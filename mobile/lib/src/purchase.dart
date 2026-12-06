import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:in_app_purchase/in_app_purchase.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// 完全版（買い切り・消費しないアイテム）。App Store Connect と Google Play Console に同じ ID で作る。
const kFullVersionId = 'gelande_full';
const _prefKey = 'gelande.full';

class PurchaseState {
  const PurchaseState({this.full = false, this.busy = false, this.message});
  final bool full;
  final bool busy;
  final String? message;
  PurchaseState copyWith({bool? full, bool? busy, String? message}) =>
      PurchaseState(full: full ?? this.full, busy: busy ?? this.busy, message: message);
}

final purchaseProvider = NotifierProvider<PurchaseNotifier, PurchaseState>(PurchaseNotifier.new);

class PurchaseNotifier extends Notifier<PurchaseState> {
  final _iap = InAppPurchase.instance;
  StreamSubscription<List<PurchaseDetails>>? _sub;

  @override
  PurchaseState build() {
    _sub = _iap.purchaseStream.listen(_onPurchases, onError: (_) => state = state.copyWith(busy: false, message: '購入の処理でエラーが起きました'));
    ref.onDispose(() => _sub?.cancel());
    _load();
    return const PurchaseState();
  }

  Future<void> _load() async {
    final p = await SharedPreferences.getInstance();
    if (p.getBool(_prefKey) == true) state = state.copyWith(full: true);
  }

  Future<void> _unlock() async {
    final p = await SharedPreferences.getInstance();
    await p.setBool(_prefKey, true);
    state = state.copyWith(full: true, busy: false, message: '完全版になりました');
  }

  Future<void> _onPurchases(List<PurchaseDetails> list) async {
    for (final d in list) {
      if (d.productID != kFullVersionId) continue;
      switch (d.status) {
        case PurchaseStatus.purchased:
        case PurchaseStatus.restored:
          await _unlock();
        case PurchaseStatus.error:
          state = state.copyWith(busy: false, message: '購入できませんでした');
        case PurchaseStatus.canceled:
          state = state.copyWith(busy: false, message: null);
        case PurchaseStatus.pending:
          state = state.copyWith(busy: true, message: '支払いの確認を待っています');
      }
      if (d.pendingCompletePurchase) await _iap.completePurchase(d);
    }
  }

  Future<void> buy() async {
    if (state.full || state.busy) return;
    if (!await _iap.isAvailable()) {
      state = state.copyWith(message: 'ストアにつながりません');
      return;
    }
    state = state.copyWith(busy: true, message: null);
    final res = await _iap.queryProductDetails({kFullVersionId});
    if (res.productDetails.isEmpty) {
      state = state.copyWith(busy: false, message: '完全版が見つかりません（ストアの準備中）');
      return;
    }
    await _iap.buyNonConsumable(purchaseParam: PurchaseParam(productDetails: res.productDetails.first));
  }

  Future<void> restore() async {
    if (!await _iap.isAvailable()) {
      state = state.copyWith(message: 'ストアにつながりません');
      return;
    }
    state = state.copyWith(busy: true, message: null);
    await _iap.restorePurchases();
    // 復元するものがなければ何も届かないので、少し待って知らせる
    Future.delayed(const Duration(seconds: 4), () {
      if (!state.full && state.busy) state = state.copyWith(busy: false, message: '復元できる購入はありませんでした');
    });
  }
}
