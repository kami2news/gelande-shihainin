import 'dart:collection';
import 'dart:convert';
import 'dart:io';

import 'package:flutter/widgets.dart';
import 'package:flutter/services.dart';
import 'package:flutter_inappwebview/flutter_inappwebview.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:path_provider/path_provider.dart';
import 'package:share_plus/share_plus.dart';
import 'package:url_launcher/url_launcher.dart';

import 'game_server.dart';
import 'purchase.dart';

class GamePage extends ConsumerStatefulWidget {
  const GamePage({super.key});
  @override
  ConsumerState<GamePage> createState() => _GamePageState();
}

class _GamePageState extends ConsumerState<GamePage> {
  InAppWebViewController? _web;

  /// ゲームより先に入れておくもの：版（購入済みなら完全版）と、ゲームからアプリへの窓口 GelandeHost
  UserScript _bootScript(bool full) => UserScript(
        injectionTime: UserScriptInjectionTime.AT_DOCUMENT_START,
        source: '''
window.GELANDE_EDITION = ${full ? "'full'" : "'trial'"};
window.GelandeHost = { postMessage: function (m) { window.flutter_inappwebview.callHandler('GelandeHost', String(m)); } };
''',
      );

  Future<void> _onHostMessage(List<dynamic> args) async {
    if (args.isEmpty) return;
    final Map<String, dynamic> m;
    try {
      m = jsonDecode(args.first as String) as Map<String, dynamic>;
    } catch (_) {
      return;
    }
    final purchase = ref.read(purchaseProvider.notifier);
    switch (m['t']) {
      case 'buy':
        await purchase.buy();
      case 'restore':
        await purchase.restore();
      case 'saveFile':
        await _shareSave(m['name'] as String? ?? 'gelande-save.txt', m['data'] as String? ?? '');
    }
  }

  /// 引き継ぎ用ファイルを共有シートで渡す（ファイル・ドライブ・メールなどに保存できる）
  Future<void> _shareSave(String name, String data) async {
    final safe = name.replaceAll(RegExp(r'[^A-Za-z0-9._-]'), '_');
    final f = File('${(await getTemporaryDirectory()).path}/$safe');
    await f.writeAsString(data);
    await SharePlus.instance.share(ShareParams(files: [XFile(f.path, mimeType: 'text/plain')], subject: 'ゲレンデ支配人のセーブ'));
  }

  /// 知らせはゲームの中のトースト（KG1 の見た目）で出す
  Future<void> _toast(String msg) async {
    await _web?.evaluateJavascript(source: 'window.gelandeToast && window.gelandeToast(${jsonEncode(msg)});');
  }

  @override
  Widget build(BuildContext context) {
    final full = ref.watch(purchaseProvider.select((s) => s.full));
    ref.listen(purchaseProvider, (prev, next) {
      if (next.full && !(prev?.full ?? false)) {
        _web?.evaluateJavascript(source: 'window.GELANDE_EDITION="full"; window.gelandeUnlock && window.gelandeUnlock();');
        _web?.removeAllUserScripts().then((_) => _web?.addUserScript(userScript: _bootScript(true)));
      }
      if (next.message != null && next.message != prev?.message) _toast(next.message!);
    });

    return PopScope(
      canPop: false,
      // 戻るボタン：ゲームの窓が開いていれば閉じる（Esc と同じ）。何も開いていなければアプリを閉じる
      onPopInvokedWithResult: (didPop, _) async {
        if (didPop) return;
        final closed = await _web?.evaluateJavascript(source: '''
(function(){ var m=document.getElementById('modal'); var open = m && !m.hidden;
 document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
 return open || !!document.querySelector('.bxw:not([hidden]), .sheet.open'); })()''');
        if (closed != true) SystemNavigator.pop();
      },
      child: ColoredBox(
        color: const Color(0xFF0F2630),
        child: InAppWebView(
          initialUrlRequest: URLRequest(url: WebUri.uri(GameServer.home)),
          initialUserScripts: UnmodifiableListView([_bootScript(full)]),
          initialSettings: InAppWebViewSettings(
            mediaPlaybackRequiresUserGesture: false,
            allowsInlineMediaPlayback: true,
            javaScriptEnabled: true,
            supportZoom: false,
            transparentBackground: false,
            disableContextMenu: true,
            useShouldOverrideUrlLoading: true,
            supportMultipleWindows: true,
            isInspectable: false,
          ),
          onWebViewCreated: (c) {
            _web = c;
            c.addJavaScriptHandler(handlerName: 'GelandeHost', callback: _onHostMessage);
          },
          // 外へのリンク（意見の窓口・参考資料）はふだんのブラウザで開く
          shouldOverrideUrlLoading: (c, nav) async {
            final u = nav.request.url;
            if (u == null || u.host == 'localhost') return NavigationActionPolicy.ALLOW;
            await launchUrl(u, mode: LaunchMode.externalApplication);
            return NavigationActionPolicy.CANCEL;
          },
          onCreateWindow: (c, req) async {
            final u = req.request.url;
            if (u != null) await launchUrl(u, mode: LaunchMode.externalApplication);
            return false;
          },
        ),
      ),
    );
  }
}
