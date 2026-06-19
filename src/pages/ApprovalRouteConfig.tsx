import { useState, useEffect } from 'react'
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  Space,
  Tag,
  Switch,
  Typography,
  Row,
  Col,
  Divider,
  Empty,
  Popconfirm,
  message,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SettingOutlined,
  BranchesOutlined,
  DotChartOutlined,
} from '@ant-design/icons'
import ReactECharts from 'echarts-for-react'
import PageHeader from '@/components/PageHeader'
import type {
  ApprovalRoute,
  ApprovalBranch,
  RouteCondition,
  ApprovalStep,
  ConditionField,
  ConditionOperator,
  CreateApprovalRouteInput,
  UpdateApprovalRouteInput,
} from '../../api/types'
import axios from 'axios'

const { Title, Text } = Typography
const { Option } = Select
const { TextArea } = Input

const caseTypes = ['民事', '商事', '劳动争议', '知识产权', '房产纠纷', '合同纠纷', '侵权责任']
const departments = ['民事审判庭', '商事审判庭', '劳动争议庭', '知识产权庭', '执行局', '立案庭']
const roles = ['judge', 'clerk', 'approver', 'mediation_admin', 'admin']
const roleNames: Record<string, string> = {
  judge: '法官',
  clerk: '书记员',
  approver: '审批员',
  mediation_admin: '调解管理员',
  admin: '管理员',
}

interface ConditionFormItem {
  field: ConditionField
  operator: ConditionOperator
  value: string | number | string[]
}

interface StepFormItem {
  order: number
  role: string
  stepName: string
  userId?: string
}

interface BranchFormItem {
  name: string
  conditions: ConditionFormItem[]
  steps: StepFormItem[]
}

interface RouteFormData {
  name: string
  description?: string
  conditions: ConditionFormItem[]
  branches: BranchFormItem[]
  isDefault: boolean
  isActive: boolean
}

const fieldLabels: Record<ConditionField, string> = {
  caseType: '案件类型',
  amount: '标的额',
  department: '部门',
}

const operatorLabels: Record<ConditionOperator, string> = {
  eq: '等于',
  ne: '不等于',
  gt: '大于',
  gte: '大于等于',
  lt: '小于',
  lte: '小于等于',
  in: '包含',
}

function getOperatorOptions(field: ConditionField): { label: string; value: ConditionOperator }[] {
  if (field === 'caseType' || field === 'department') {
    return [
      { label: '等于', value: 'eq' },
      { label: '不等于', value: 'ne' },
      { label: '包含', value: 'in' },
    ]
  }
  return [
    { label: '大于', value: 'gt' },
    { label: '大于等于', value: 'gte' },
    { label: '小于', value: 'lt' },
    { label: '小于等于', value: 'lte' },
    { label: '等于', value: 'eq' },
    { label: '不等于', value: 'ne' },
  ]
}

export default function ApprovalRouteConfig() {
  const [routes, setRoutes] = useState<ApprovalRoute[]>([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingRoute, setEditingRoute] = useState<ApprovalRoute | null>(null)
  const [flowChartVisible, setFlowChartVisible] = useState(false)
  const [selectedRoute, setSelectedRoute] = useState<ApprovalRoute | null>(null)
  const [form] = Form.useForm<RouteFormData>()

  const fetchRoutes = async () => {
    setLoading(true)
    try {
      const res = await axios.get('/api/approval-routes')
      setRoutes(res.data.data)
    } catch (error) {
      message.error('获取审批路由失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRoutes()
  }, [])

  const handleAdd = () => {
    setEditingRoute(null)
    form.resetFields()
    form.setFieldsValue({
      conditions: [],
      branches: [],
      isDefault: false,
      isActive: true,
    })
    setModalVisible(true)
  }

  const handleEdit = (route: ApprovalRoute) => {
    setEditingRoute(route)
    form.setFieldsValue({
      name: route.name,
      description: route.description,
      conditions: route.conditions as ConditionFormItem[],
      branches: route.branches.map((b) => ({
        name: b.name,
        conditions: b.conditions as ConditionFormItem[],
        steps: b.steps.map((s) => ({
          order: s.order,
          role: s.role,
          stepName: s.stepName,
          userId: s.userId,
        })),
      })),
      isDefault: route.isDefault,
      isActive: route.isActive,
    })
    setModalVisible(true)
  }

  const handleDelete = async (id: string) => {
    try {
      await axios.delete(`/api/approval-routes/${id}`)
      message.success('删除成功')
      fetchRoutes()
    } catch (error) {
      message.error('删除失败')
    }
  }

  const handleSubmit = async (values: RouteFormData) => {
    try {
      const input: CreateApprovalRouteInput = {
        name: values.name,
        description: values.description,
        conditions: values.conditions,
        branches: values.branches.map((b) => ({
          name: b.name,
          conditions: b.conditions,
          steps: b.steps,
        })),
        isDefault: values.isDefault,
        isActive: values.isActive,
      }

      if (editingRoute) {
        await axios.put(`/api/approval-routes/${editingRoute.id}`, input as UpdateApprovalRouteInput)
        message.success('更新成功')
      } else {
        await axios.post('/api/approval-routes', input)
        message.success('创建成功')
      }
      setModalVisible(false)
      fetchRoutes()
    } catch (error) {
      message.error('保存失败')
    }
  }

  const showFlowChart = (route: ApprovalRoute) => {
    setSelectedRoute(route)
    setFlowChartVisible(true)
  }

  const getFlowChartOption = () => {
    if (!selectedRoute) return {}

    const nodes: { name: string; label?: { formatter?: string }; itemStyle?: { color?: string } }[] = [
      { name: '开始', itemStyle: { color: '#52c41a' } },
    ]
    const links: { source: string; target: string; label?: { show?: boolean; formatter?: string } }[] = []

    const conditionText = selectedRoute.conditions.length > 0
      ? selectedRoute.conditions.map(c => `${fieldLabels[c.field]} ${operatorLabels[c.operator]} ${Array.isArray(c.value) ? c.value.join(',') : c.value}`).join('\n')
      : '无前置条件'

    nodes.push({ name: '路由条件', label: { formatter: conditionText } })
    links.push({ source: '开始', target: '路由条件' })

    selectedRoute.branches.forEach((branch, branchIndex) => {
      const branchConditionText = branch.conditions.length > 0
        ? branch.conditions.map(c => `${fieldLabels[c.field]} ${operatorLabels[c.operator]} ${Array.isArray(c.value) ? c.value.join(',') : c.value}`).join('\n')
        : '默认分支'

      const branchNodeName = `分支${branchIndex + 1}: ${branch.name}`
      nodes.push({ name: branchNodeName, label: { formatter: branchConditionText }, itemStyle: { color: '#1890ff' } })
      links.push({ source: '路由条件', target: branchNodeName, label: { show: true, formatter: `分支${branchIndex + 1}` } })

      let prevNode = branchNodeName
      branch.steps.forEach((step, stepIndex) => {
        const stepNodeName = `步骤${step.order}: ${step.stepName}`
        nodes.push({
          name: stepNodeName,
          label: { formatter: `${step.stepName}\n(${roleNames[step.role] || step.role})` },
          itemStyle: { color: '#722ed1' },
        })
        links.push({ source: prevNode, target: stepNodeName })
        prevNode = stepNodeName
      })

      nodes.push({ name: `结束${branchIndex + 1}`, itemStyle: { color: '#fa8c16' } })
      links.push({ source: prevNode, target: `结束${branchIndex + 1}` })
    })

    return {
      tooltip: {
        trigger: 'item',
        formatter: (params: { data: { label?: { formatter?: string } }; name: string }) => {
          return params.data.label?.formatter || params.name
        },
      },
      series: [
        {
          type: 'graph',
          layout: 'force',
          animation: false,
          label: {
            show: true,
            position: 'right',
            formatter: '{b}',
          },
          draggable: true,
          data: nodes.map((n, i) => ({ id: n.name, name: n.name, label: n.label, itemStyle: n.itemStyle })),
          force: {
            repulsion: 500,
            edgeLength: 150,
          },
          edges: links.map((l) => ({
            source: l.source,
            target: l.target,
            label: l.label,
            lineStyle: {
              color: '#source',
              curveness: 0.2,
            },
          })),
          lineStyle: {
            color: '#1890ff',
            width: 2,
            curveness: 0.2,
          },
          emphasis: {
            focus: 'adjacency',
            lineStyle: {
              width: 4,
            },
          },
        },
      ],
    }
  }

  const columns = [
    {
      title: '路由名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: '路由条件',
      dataIndex: 'conditions',
      key: 'conditions',
      render: (conditions: RouteCondition[]) => {
        if (conditions.length === 0) return <Tag>无前置条件</Tag>
        return conditions.map((c, i) => (
          <Tag key={i}>
            {fieldLabels[c.field]} {operatorLabels[c.operator]} {Array.isArray(c.value) ? c.value.join(',') : c.value}
          </Tag>
        ))
      },
    },
    {
      title: '分支数',
      key: 'branches',
      render: (_: unknown, record: ApprovalRoute) => record.branches.length,
      width: 100,
    },
    {
      title: '默认路由',
      dataIndex: 'isDefault',
      key: 'isDefault',
      render: (v: boolean) => (v ? <Tag color="gold">是</Tag> : <Tag>否</Tag>),
      width: 100,
    },
    {
      title: '状态',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (v: boolean) => (v ? <Tag color="green">启用</Tag> : <Tag color="red">停用</Tag>),
      width: 100,
    },
    {
      title: '操作',
      key: 'actions',
      width: 250,
      render: (_: unknown, record: ApprovalRoute) => (
        <Space>
          <Button size="small" icon={<DotChartOutlined />} onClick={() => showFlowChart(record)}>
            流程图
          </Button>
          <Button size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Popconfirm title="确定删除此路由？" onConfirm={() => handleDelete(record.id)}>
            <Button size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div className="p-6">
      <PageHeader
        title="审批路由配置"
        subtitle="配置案件排期审批的路由规则和审批流程"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            新增路由
          </Button>
        }
      />

      <Card>
        <Table
          rowKey="id"
          columns={columns}
          dataSource={routes}
          loading={loading}
          pagination={{ pageSize: 10 }}
          locale={{ emptyText: <Empty description="暂无审批路由" /> }}
        />
      </Card>

      <Modal
        title={editingRoute ? '编辑审批路由' : '新增审批路由'}
        open={modalVisible}
        width={900}
        onCancel={() => setModalVisible(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="name"
                label="路由名称"
                rules={[{ required: true, message: '请输入路由名称' }]}
              >
                <Input placeholder="请输入路由名称" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="description" label="描述">
                <Input placeholder="请输入描述" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="isDefault" label="设为默认路由" valuePropName="checked">
                <Switch />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="isActive" label="启用状态" valuePropName="checked">
                <Switch defaultChecked />
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left">
            <Space>
              <SettingOutlined />
              路由前置条件
            </Space>
          </Divider>

          <Form.List name="conditions">
            {(fields, { add, remove }) => (
              <>
                {fields.map((field, index) => (
                  <Card key={field.key} size="small" className="mb-3">
                    <Row gutter={16} align="middle">
                      <Col span={7}>
                        <Form.Item
                          {...field}
                          name={[field.name, 'field']}
                          label="字段"
                          rules={[{ required: true }]}
                          className="!mb-0"
                        >
                          <Select placeholder="选择字段">
                            <Option value="caseType">案件类型</Option>
                            <Option value="amount">标的额</Option>
                            <Option value="department">部门</Option>
                          </Select>
                        </Form.Item>
                      </Col>
                      <Col span={6}>
                        <Form.Item
                          {...field}
                          name={[field.name, 'operator']}
                          label="操作符"
                          rules={[{ required: true }]}
                          className="!mb-0"
                        >
                          <Select placeholder="选择操作符">
                            {getOperatorOptions('caseType').map((op) => (
                              <Option key={op.value} value={op.value}>
                                {op.label}
                              </Option>
                            ))}
                          </Select>
                        </Form.Item>
                      </Col>
                      <Col span={9}>
                        <Form.Item
                          noStyle
                          shouldUpdate={(prev, curr) =>
                            prev.conditions?.[index]?.field !== curr.conditions?.[index]?.field
                          }
                        >
                          {({ getFieldValue }) => {
                            const fieldValue = getFieldValue(['conditions', index, 'field']) as ConditionField
                            if (fieldValue === 'caseType') {
                              return (
                                <Form.Item
                                  {...field}
                                  name={[field.name, 'value']}
                                  label="值"
                                  rules={[{ required: true }]}
                                  className="!mb-0"
                                >
                                  <Select mode="multiple" placeholder="选择案件类型">
                                    {caseTypes.map((t) => (
                                      <Option key={t} value={t}>
                                        {t}
                                      </Option>
                                    ))}
                                  </Select>
                                </Form.Item>
                              )
                            }
                            if (fieldValue === 'department') {
                              return (
                                <Form.Item
                                  {...field}
                                  name={[field.name, 'value']}
                                  label="值"
                                  rules={[{ required: true }]}
                                  className="!mb-0"
                                >
                                  <Select mode="multiple" placeholder="选择部门">
                                    {departments.map((d) => (
                                      <Option key={d} value={d}>
                                        {d}
                                      </Option>
                                    ))}
                                  </Select>
                                </Form.Item>
                              )
                            }
                            return (
                              <Form.Item
                                {...field}
                                name={[field.name, 'value']}
                                label="值"
                                rules={[{ required: true }]}
                                className="!mb-0"
                              >
                                <InputNumber placeholder="输入标的额" style={{ width: '100%' }} />
                              </Form.Item>
                            )
                          }}
                        </Form.Item>
                      </Col>
                      <Col span={2}>
                        <Button type="text" danger onClick={() => remove(field.name)}>
                          <DeleteOutlined />
                        </Button>
                      </Col>
                    </Row>
                  </Card>
                ))}
                <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                  添加条件
                </Button>
              </>
            )}
          </Form.List>

          <Divider orientation="left">
            <Space>
              <BranchesOutlined />
              审批分支
            </Space>
          </Divider>

          <Form.List name="branches">
            {(branchFields, { add: addBranch, remove: removeBranch }) => (
              <>
                {branchFields.map((branchField, branchIndex) => (
                  <Card
                    key={branchField.key}
                    size="small"
                    className="mb-4"
                    title={
                      <Space>
                        <Tag color="blue">分支 {branchIndex + 1}</Tag>
                        <Form.Item
                          {...branchField}
                          name={[branchField.name, 'name']}
                          rules={[{ required: true, message: '请输入分支名称' }]}
                          className="!mb-0"
                        >
                          <Input placeholder="分支名称" style={{ width: 200 }} />
                        </Form.Item>
                        <Button
                          type="text"
                          danger
                          onClick={() => removeBranch(branchField.name)}
                          disabled={branchFields.length <= 1}
                        >
                          <DeleteOutlined /> 删除分支
                        </Button>
                      </Space>
                    }
                    extra={
                      <Tag color={branchIndex === 0 ? 'gold' : 'default'}>
                        {branchIndex === 0 ? '默认分支' : `分支 ${branchIndex + 1}`}
                      </Tag>
                    }
                  >
                    <Title level={5} className="!mt-0 !mb-3">
                      分支条件
                    </Title>
                    <Form.List name={[branchField.name, 'conditions']}>
                      {(condFields, { add: addCond, remove: removeCond }) => (
                        <>
                          {condFields.map((condField, condIndex) => (
                            <Card key={condField.key} size="small" className="mb-2">
                              <Row gutter={16} align="middle">
                                <Col span={7}>
                                  <Form.Item
                                    {...condField}
                                    name={[condField.name, 'field']}
                                    rules={[{ required: true }]}
                                    className="!mb-0"
                                  >
                                    <Select placeholder="选择字段">
                                      <Option value="caseType">案件类型</Option>
                                      <Option value="amount">标的额</Option>
                                      <Option value="department">部门</Option>
                                    </Select>
                                  </Form.Item>
                                </Col>
                                <Col span={6}>
                                  <Form.Item
                                    {...condField}
                                    name={[condField.name, 'operator']}
                                    rules={[{ required: true }]}
                                    className="!mb-0"
                                  >
                                    <Select placeholder="选择操作符">
                                      {getOperatorOptions('caseType').map((op) => (
                                        <Option key={op.value} value={op.value}>
                                          {op.label}
                                        </Option>
                                      ))}
                                    </Select>
                                  </Form.Item>
                                </Col>
                                <Col span={9}>
                                  <Form.Item
                                    noStyle
                                    shouldUpdate={(prev, curr) => {
                                      const prevBranch = prev.branches?.[branchIndex]
                                      const currBranch = curr.branches?.[branchIndex]
                                      return (
                                        prevBranch?.conditions?.[condIndex]?.field !==
                                        currBranch?.conditions?.[condIndex]?.field
                                      )
                                    }}
                                  >
                                    {({ getFieldValue }) => {
                                      const fieldValue = getFieldValue([
                                        'branches',
                                        branchIndex,
                                        'conditions',
                                        condIndex,
                                        'field',
                                      ]) as ConditionField
                                      if (fieldValue === 'caseType') {
                                        return (
                                          <Form.Item
                                            {...condField}
                                            name={[condField.name, 'value']}
                                            rules={[{ required: true }]}
                                            className="!mb-0"
                                          >
                                            <Select mode="multiple" placeholder="选择案件类型">
                                              {caseTypes.map((t) => (
                                                <Option key={t} value={t}>
                                                  {t}
                                                </Option>
                                              ))}
                                            </Select>
                                          </Form.Item>
                                        )
                                      }
                                      if (fieldValue === 'department') {
                                        return (
                                          <Form.Item
                                            {...condField}
                                            name={[condField.name, 'value']}
                                            rules={[{ required: true }]}
                                            className="!mb-0"
                                          >
                                            <Select mode="multiple" placeholder="选择部门">
                                              {departments.map((d) => (
                                                <Option key={d} value={d}>
                                                  {d}
                                                </Option>
                                              ))}
                                            </Select>
                                          </Form.Item>
                                        )
                                      }
                                      return (
                                        <Form.Item
                                          {...condField}
                                          name={[condField.name, 'value']}
                                          rules={[{ required: true }]}
                                          className="!mb-0"
                                        >
                                          <InputNumber placeholder="输入标的额" style={{ width: '100%' }} />
                                        </Form.Item>
                                      )
                                    }}
                                  </Form.Item>
                                </Col>
                                <Col span={2}>
                                  <Button type="text" danger onClick={() => removeCond(condField.name)}>
                                    <DeleteOutlined />
                                  </Button>
                                </Col>
                              </Row>
                            </Card>
                          ))}
                          <Button type="dashed" onClick={() => addCond()} block size="small" icon={<PlusOutlined />}>
                            添加分支条件
                          </Button>
                        </>
                      )}
                    </Form.List>

                    <Divider className="!my-4" />

                    <Title level={5} className="!mt-0 !mb-3">
                      审批步骤
                    </Title>
                    <Form.List name={[branchField.name, 'steps']}>
                      {(stepFields, { add: addStep, remove: removeStep }) => (
                        <>
                          {stepFields.map((stepField, stepIndex) => (
                            <Card key={stepField.key} size="small" className="mb-2">
                              <Row gutter={16} align="middle">
                                <Col span={4}>
                                  <Tag color="purple">步骤 {stepIndex + 1}</Tag>
                                </Col>
                                <Col span={7}>
                                  <Form.Item
                                    {...stepField}
                                    name={[stepField.name, 'stepName']}
                                    rules={[{ required: true, message: '请输入步骤名称' }]}
                                    className="!mb-0"
                                  >
                                    <Input placeholder="步骤名称" />
                                  </Form.Item>
                                </Col>
                                <Col span={7}>
                                  <Form.Item
                                    {...stepField}
                                    name={[stepField.name, 'role']}
                                    rules={[{ required: true, message: '请选择审批角色' }]}
                                    className="!mb-0"
                                  >
                                    <Select placeholder="选择审批角色">
                                      {roles.map((r) => (
                                        <Option key={r} value={r}>
                                          {roleNames[r]}
                                        </Option>
                                      ))}
                                    </Select>
                                  </Form.Item>
                                </Col>
                                <Col span={4}>
                                  <Form.Item
                                    {...stepField}
                                    name={[stepField.name, 'order']}
                                    initialValue={stepIndex}
                                    className="!mb-0"
                                  >
                                    <InputNumber disabled style={{ width: '100%' }} />
                                  </Form.Item>
                                </Col>
                                <Col span={2}>
                                  <Button type="text" danger onClick={() => removeStep(stepField.name)}>
                                    <DeleteOutlined />
                                  </Button>
                                </Col>
                              </Row>
                            </Card>
                          ))}
                          <Button
                            type="dashed"
                            onClick={() => addStep({ order: stepFields.length })}
                            block
                            size="small"
                            icon={<PlusOutlined />}
                          >
                            添加审批步骤
                          </Button>
                        </>
                      )}
                    </Form.List>
                  </Card>
                ))}
                <Button type="dashed" onClick={() => addBranch({ name: '', conditions: [], steps: [] })} block icon={<PlusOutlined />}>
                  添加审批分支
                </Button>
              </>
            )}
          </Form.List>

          <Divider />

          <Form.Item className="!mb-0 text-right">
            <Space>
              <Button onClick={() => setModalVisible(false)}>取消</Button>
              <Button type="primary" htmlType="submit">
                保存
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={selectedRoute?.name ? `${selectedRoute.name} - 流程图` : '流程图'}
        open={flowChartVisible}
        width={1000}
        onCancel={() => setFlowChartVisible(false)}
        footer={null}
      >
        {selectedRoute && (
          <div>
            <div className="mb-4">
              <Text type="secondary">
                路由条件:{' '}
                {selectedRoute.conditions.length > 0
                  ? selectedRoute.conditions
                      .map((c) => `${fieldLabels[c.field]} ${operatorLabels[c.operator]} ${Array.isArray(c.value) ? c.value.join(',') : c.value}`)
                      .join('、')
                  : '无前置条件'}
              </Text>
            </div>
            <ReactECharts option={getFlowChartOption()} style={{ height: 500 }} />
          </div>
        )}
      </Modal>
    </div>
  )
}
