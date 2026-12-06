// ゲレンデ支配人 スマホ版
// ゲーム（tools/build の mobile 版）を端末内の小さなサーバーから WebView で開く。
// 無料で始めて、3 シーズン目の冬で止まる。完全版（買い切り）を買うと続きを遊べる。
import 'package:flutter/widgets.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'src/game_page.dart';
import 'src/game_server.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  SystemChrome.setEnabledSystemUIMode(SystemUiMode.edgeToEdge);
  await GameServer.start();
  runApp(const ProviderScope(child: GelandeApp()));
}

class GelandeApp extends StatelessWidget {
  const GelandeApp({super.key});

  @override
  Widget build(BuildContext context) {
    // 画面はすべてゲーム（KG1）が描く。アプリ側は器だけ。
    return WidgetsApp(
      title: 'ゲレンデ支配人',
      debugShowCheckedModeBanner: false,
      color: const Color(0xFF0F2630),
      home: const GamePage(),
      pageRouteBuilder: <T>(RouteSettings s, WidgetBuilder b) => PageRouteBuilder<T>(settings: s, pageBuilder: (c, _, _) => b(c)),
    );
  }
}
