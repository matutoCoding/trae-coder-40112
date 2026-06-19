import { type Response } from 'express'
import { type AuthRequest } from '../middleware/auth.js'

export const createApplication = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const {
      caseNumber,
      caseType,
      caseName,
      amount,
      department,
      slotId,
      roomId,
      date,
      startTime,
      endTime,
      participants,
      remarks,
    } = req.body

    if (!caseNumber || !caseType || !caseName || !slotId || !roomId || !date || !startTime || !endTime) {
      res.status(400).json({
        success: false,
        error: '案件信息、时段和日期为必填项',
      })
      return
    }

    const newApplication = {
      id: Date.now().toString(),
      caseNumber,
      caseType,
      caseName,
      amount,
      applicantId: req.user?.id || 'anonymous',
      applicantName: req.user?.name || '匿名用户',
      department,
      slotId,
      roomId,
      date: new Date(date),
      startTime,
      endTime,
      participants: participants || [],
      remarks,
      status: 'pending',
      currentStep: 0,
      approvalRouteId: '1',
      approvalBranchId: 'branch-1',
      approvalRecords: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    res.status(201).json({
      success: true,
      data: newApplication,
      message: '排期申请提交成功',
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '提交排期申请失败',
    })
  }
}

export const getApplications = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status, applicantId, roomId, startDate, endDate } = req.query

    const applications = [
      {
        id: 'app-1',
        caseNumber: '(2025)京民初字第001号',
        caseType: '民事',
        caseName: '张三诉李四合同纠纷案',
        amount: 50000,
        applicantId: 'user-1',
        applicantName: '王法官',
        department: '民事庭',
        slotId: 'slot-1',
        roomId: '1',
        date: new Date(),
        startTime: '09:00',
        endTime: '11:30',
        participants: ['张三', '李四', '王五'],
        remarks: '需要准备合同原件',
        status: 'pending',
        currentStep: 1,
        approvalRouteId: '1',
        approvalBranchId: 'branch-1',
        approvalRecords: [
          {
            id: 'record-1',
            applicationId: 'app-1',
            stepOrder: 1,
            stepName: '书记员审核',
            approverId: 'user-2',
            approverName: '李书记员',
            action: 'approve',
            opinion: '材料齐全，同意',
            createdAt: new Date(),
          },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]

    let filteredApplications = applications
    if (status) {
      filteredApplications = filteredApplications.filter((app) => app.status === status)
    }
    if (applicantId) {
      filteredApplications = filteredApplications.filter((app) => app.applicantId === applicantId)
    }
    if (roomId) {
      filteredApplications = filteredApplications.filter((app) => app.roomId === roomId)
    }
    if (startDate && endDate) {
      const start = new Date(startDate as string)
      const end = new Date(endDate as string)
      filteredApplications = filteredApplications.filter(
        (app) => app.date >= start && app.date <= end,
      )
    }

    res.status(200).json({
      success: true,
      data: filteredApplications,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取排期申请列表失败',
    })
  }
}

export const processApproval = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { action, opinion } = req.body

    if (!action || !['approve', 'reject', 'transfer'].includes(action)) {
      res.status(400).json({
        success: false,
        error: '审批操作为必填项，且必须为 approve、reject 或 transfer',
      })
      return
    }

    const approvalRecord = {
      id: Date.now().toString(),
      applicationId: id,
      stepOrder: 2,
      stepName: '法官审批',
      approverId: req.user?.id || 'anonymous',
      approverName: req.user?.name || '匿名用户',
      action,
      opinion,
      createdAt: new Date(),
    }

    const updatedApplication = {
      id,
      status: action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : 'pending',
      currentStep: action === 'approve' ? 2 : 1,
      approvalRecords: [approvalRecord],
      updatedAt: new Date(),
    }

    res.status(200).json({
      success: true,
      data: updatedApplication,
      message: `审批${action === 'approve' ? '通过' : action === 'reject' ? '驳回' : '转交'}成功`,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '审批操作失败',
    })
  }
}

export const getApprovalChain = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const approvalChain = {
      applicationId: id,
      routeName: '默认审批流程',
      branchName: '标准分支',
      steps: [
        {
          order: 1,
          role: 'clerk',
          stepName: '书记员审核',
          status: 'completed',
          approver: {
            id: 'user-2',
            name: '李书记员',
          },
          action: 'approve',
          opinion: '材料齐全，同意',
          completedAt: new Date(),
        },
        {
          order: 2,
          role: 'judge',
          stepName: '法官审批',
          status: 'pending',
          approver: null,
          action: null,
          opinion: null,
          completedAt: null,
        },
      ],
      currentStep: 2,
    }

    res.status(200).json({
      success: true,
      data: approvalChain,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取审批链失败',
    })
  }
}
