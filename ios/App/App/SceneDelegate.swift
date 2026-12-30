import UIKit
import Capacitor

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = MuffinBridgeViewController()
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}

class MuffinBridgeViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        super.capacitorDidLoad()
        // 앱 안 로컬 플러그인 등록 (알림 권한 거부 시 앱 설정 열기)
        bridge?.registerPluginInstance(AppSettingsPlugin())
        bridge?.registerPluginInstance(MuffinStatusBarPlugin())

        // 화면 전체가 위아래로 튕기며 밀리는 것(바운스)을 막는다.
        // 뉴스 목록처럼 내용이 긴 화면의 스크롤은 그대로 되고, 끝에서 튕기지만 않는다.
        // 바텀시트 등 안쪽 스크롤 영역은 별도 스크롤뷰라 영향이 없다.
        webView?.scrollView.bounces = false
        webView?.scrollView.alwaysBounceVertical = false
        webView?.scrollView.alwaysBounceHorizontal = false
    }
}

// 화면별 상태바(시간·배터리) 글자색을 바꾼다 (#402).
// 뉴스 상세처럼 상단이 검은 화면에서는 흰 글자(light), 나머지는 시스템 기본(default).
@objc(MuffinStatusBarPlugin)
public class MuffinStatusBarPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "MuffinStatusBarPlugin"
    public let jsName = "MuffinStatusBar"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "setStyle", returnType: CAPPluginReturnPromise)
    ]

    @objc func setStyle(_ call: CAPPluginCall) {
        let style: UIStatusBarStyle = call.getString("style") == "light" ? .lightContent : .default
        bridge?.statusBarStyle = style
        call.resolve()
    }
}
