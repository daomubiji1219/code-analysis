/* eslint-disable @typescript-eslint/no-explicit-any */
// src/components/Auth/ProfilePage.tsx
import React, { useState, useEffect } from "react";
import {
  Card,
  Form,
  Input,
  Button,
  Avatar,
  Typography,
  Space,
  Divider,
  message,
  Upload,
  Tag,
  Row,
  Col,
} from "antd";
import {
  UserOutlined,
  MailOutlined,
  EditOutlined,
  SaveOutlined,
  CameraOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "@/store/index";
import { updateProfileAsync, clearError } from "@/store/slices/authSlice";
import type { User } from "@/types/auth";

const { Title, Text } = Typography;

const ProfilePage: React.FC = () => {
  const [form] = Form.useForm();
  const dispatch = useDispatch<AppDispatch>();
  const { user, isLoading, error } = useSelector(
    (state: RootState) => state.auth
  );
  const [isEditing, setIsEditing] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(user?.avatar);

  useEffect(() => {
    if (user) {
      form.setFieldsValue({
        username: user.username,
        email: user.email,
      });
      setAvatarUrl(user.avatar);
    }
  }, [user, form]);

  useEffect(() => {
    if (error) {
      message.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const handleSubmit = async (values: Pick<User, "username" | "email">) => {
    await dispatch(
      updateProfileAsync({
        ...values,
        avatar: avatarUrl,
      })
    ).unwrap();
    message.success("个人信息更新成功！");
    setIsEditing(false);
  };

  const handleCancel = () => {
    form.resetFields();
    setAvatarUrl(user?.avatar);
    setIsEditing(false);
    dispatch(clearError());
  };

  const handleAvatarChange = (info: any) => {
    if (info.file.status === "done") {
      // 这里应该是上传到服务器后返回的URL
      // 现在我们使用本地预览
      const reader = new FileReader();
      reader.onload = (e) => {
        setAvatarUrl(e.target?.result as string);
      };
      reader.readAsDataURL(info.file.originFileObj);
    }
  };

  const beforeUpload = (file: File) => {
    const isJpgOrPng = file.type === "image/jpeg" || file.type === "image/png";
    if (!isJpgOrPng) {
      message.error("只能上传 JPG/PNG 格式的图片！");
      return false;
    }
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      message.error("图片大小不能超过 2MB！");
      return false;
    }
    return true;
  };

  const getRoleColor = (role: string) => {
    return role === "admin" ? "red" : "blue";
  };

  const getRoleText = (role: string) => {
    return role === "admin" ? "管理员" : "普通用户";
  };

  if (!user) {
    return (
      <div style={{ padding: "24px", textAlign: "center" }}>
        <Text type="secondary">用户信息加载中...</Text>
      </div>
    );
  }

  return (
    <div style={{ padding: "24px", maxWidth: "800px", margin: "0 auto" }}>
      <Card
        title={
          <Space>
            <UserOutlined />
            <span>个人资料</span>
          </Space>
        }
        extra={
          !isEditing ? (
            <Button
              type="primary"
              icon={<EditOutlined />}
              onClick={() => setIsEditing(true)}
            >
              编辑资料
            </Button>
          ) : (
            <Space>
              <Button
                icon={<SaveOutlined />}
                type="primary"
                loading={isLoading}
                onClick={() => form.submit()}
              >
                保存
              </Button>
              <Button icon={<CloseOutlined />} onClick={handleCancel}>
                取消
              </Button>
            </Space>
          )
        }
      >
        <Row gutter={24}>
          <Col
            xs={24}
            sm={8}
            style={{ textAlign: "center", marginBottom: "24px" }}
          >
            <div style={{ position: "relative", display: "inline-block" }}>
              <Avatar
                size={120}
                src={avatarUrl}
                icon={<UserOutlined />}
                style={{ marginBottom: "16px" }}
              />
              {isEditing && (
                <Upload
                  name="avatar"
                  showUploadList={false}
                  beforeUpload={beforeUpload}
                  onChange={handleAvatarChange}
                  customRequest={({ onSuccess }) => {
                    // 模拟上传成功
                    setTimeout(() => {
                      onSuccess?.("ok");
                    }, 1000);
                  }}
                >
                  <Button
                    type="primary"
                    shape="circle"
                    icon={<CameraOutlined />}
                    size="small"
                    style={{
                      position: "absolute",
                      bottom: "16px",
                      right: "0px",
                    }}
                  />
                </Upload>
              )}
            </div>
            <div>
              <Title level={4} style={{ margin: "8px 0" }}>
                {user.username}
              </Title>
              <Tag color={getRoleColor(user.role)}>
                {getRoleText(user.role)}
              </Tag>
            </div>
          </Col>

          <Col xs={24} sm={16}>
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
              disabled={!isEditing}
            >
              <Form.Item
                label="用户名"
                name="username"
                rules={[
                  { required: true, message: "请输入用户名！" },
                  { min: 3, message: "用户名至少3个字符！" },
                  { max: 20, message: "用户名最多20个字符！" },
                  {
                    pattern: /^[a-zA-Z0-9_]+$/,
                    message: "用户名只能包含字母、数字和下划线！",
                  },
                ]}
              >
                <Input
                  prefix={<UserOutlined />}
                  placeholder="请输入用户名"
                  size="large"
                />
              </Form.Item>

              <Form.Item
                label="邮箱地址"
                name="email"
                rules={[
                  { required: true, message: "请输入邮箱地址！" },
                  { type: "email", message: "请输入有效的邮箱地址！" },
                ]}
              >
                <Input
                  prefix={<MailOutlined />}
                  placeholder="请输入邮箱地址"
                  size="large"
                />
              </Form.Item>
            </Form>

            <Divider />

            <div>
              <Title level={5} style={{ marginBottom: "16px" }}>
                账户信息
              </Title>
              <Space direction="vertical" style={{ width: "100%" }}>
                <div
                  style={{ display: "flex", justifyContent: "space-between" }}
                >
                  <Text type="secondary">用户ID:</Text>
                  <Text code>{user.id}</Text>
                </div>
                <div
                  style={{ display: "flex", justifyContent: "space-between" }}
                >
                  <Text type="secondary">账户类型:</Text>
                  <Tag color={getRoleColor(user.role)}>
                    {getRoleText(user.role)}
                  </Tag>
                </div>
                <div
                  style={{ display: "flex", justifyContent: "space-between" }}
                >
                  <Text type="secondary">注册时间:</Text>
                  <Text>
                    {new Date(user.createdAt).toLocaleString("zh-CN")}
                  </Text>
                </div>
                {user.lastLoginAt && (
                  <div
                    style={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <Text type="secondary">最后登录:</Text>
                    <Text>
                      {new Date(user.lastLoginAt).toLocaleString("zh-CN")}
                    </Text>
                  </div>
                )}
              </Space>
            </div>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

export default ProfilePage;
