import { BrowserRouter as Router, useRoutes } from "react-router-dom";
import { ConfigProvider, App as AntdApp, Spin } from "antd";
import zhCN from "antd/locale/zh_CN";
import routes from "@/router";
import { useAppStore } from "@/stores/useAppStore";

const AppRoutes: React.FC = () => {
  const element = useRoutes(routes);
  return element;
};

const AppContent: React.FC = () => {
  const { loading, loadingText } = useAppStore();

  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: "#1E3A8A",
          borderRadius: 4,
          fontFamily: '"Noto Sans SC", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        },
      }}
    >
      <AntdApp>
        <Spin spinning={loading} tip={loadingText} size="large" fullscreen />
        <AppRoutes />
      </AntdApp>
    </ConfigProvider>
  );
};

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
