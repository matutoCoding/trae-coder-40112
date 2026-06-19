import React, { useState } from "react";
import { Form, Input, Button, Card, message, Typography } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const { Title, Text } = Typography;

interface LoginForm {
  username: string;
  password: string;
}

/**
 * 登录页面
 * 提供用户名密码登录功能，登录成功后跳转首页
 */
const Login: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm<LoginForm>();

  /**
   * 处理登录提交
   */
  const handleLogin = async (values: LoginForm) => {
    setLoading(true);
    try {
      const response = await axios.post("/api/auth/login", values);
      if (response.data.success) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));
        message.success("登录成功");
        navigate("/dashboard");
      } else {
        message.error(response.data.message || "登录失败");
      }
    } catch (error) {
      message.error("登录失败，请检查用户名和密码");
      console.error("Login error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#1E3A8A] to-[#1E40AF] p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full mb-4 shadow-lg">
            <Text className="text-4xl font-bold text-[#1E3A8A]">法</Text>
          </div>
          <Title level={2} className="!text-white !mb-2">
            法院调解室预约管理系统
          </Title>
          <Text className="text-blue-200">Court Mediation Room Reservation System</Text>
        </div>

        <Card className="shadow-2xl border-0 rounded-xl">
          <Title level={4} className="!text-center !text-[#1E3A8A] !mb-6">
            用户登录
          </Title>

          <Form
            form={form}
            name="login"
            onFinish={handleLogin}
            size="large"
            autoComplete="off"
          >
            <Form.Item
              name="username"
              rules={[{ required: true, message: "请输入用户名" }]}
            >
              <Input
                prefix={<UserOutlined className="text-[#1E3A8A]" />}
                placeholder="请输入用户名"
                className="h-12 rounded-lg"
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: "请输入密码" }]}
            >
              <Input.Password
                prefix={<LockOutlined className="text-[#1E3A8A]" />}
                placeholder="请输入密码"
                className="h-12 rounded-lg"
              />
            </Form.Item>

            <Form.Item className="!mb-6">
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                className="w-full h-12 text-lg font-medium rounded-lg bg-[#1E3A8A] hover:bg-[#1E40AF]"
              >
                登 录
              </Button>
            </Form.Item>
          </Form>

          <div className="text-center text-gray-500 text-sm">
            <Text>默认账号：admin / 密码：123456</Text>
          </div>
        </Card>

        <div className="text-center mt-8 text-blue-200 text-sm">
          <Text>© 2024 人民法院 · 司法为民 公正司法</Text>
        </div>
      </div>
    </div>
  );
};

export default Login;
