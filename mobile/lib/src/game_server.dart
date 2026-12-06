import 'package:flutter_inappwebview/flutter_inappwebview.dart';

/// assets/game を http://localhost:8317/ で配る。
/// file:// ではゲームの ES モジュール（three.js）と BGM の fetch が動かないため。
/// ポートを変えるとセーブ（localStorage）の置き場が変わるので、変えないこと。
class GameServer {
  static const port = 8317;
  static final Uri home = Uri.parse('http://localhost:$port/assets/game/index.html');
  static final _server = InAppLocalhostServer(port: port, documentRoot: './');

  static Future<void> start() async {
    if (!_server.isRunning()) await _server.start();
  }
}
