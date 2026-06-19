import { type Response } from 'express'
import { type AuthRequest } from '../middleware/auth.js'

export const searchCases = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { keyword, caseType, status, page, pageSize } = req.query

    const cases = [
      {
        id: 'case-1',
        caseNumber: '(2025)京民初字第001号',
        caseType: '民事',
        caseName: '张三诉李四合同纠纷案',
        amount: 50000,
        plaintiff: '张三',
        defendant: '李四',
        judge: '王法官',
        status: '审理中',
        createdAt: new Date('2025-01-15'),
      },
      {
        id: 'case-2',
        caseNumber: '(2025)京民初字第002号',
        caseType: '民事',
        caseName: '王五诉赵六借款纠纷案',
        amount: 1200000,
        plaintiff: '王五',
        defendant: '赵六',
        judge: '刘法官',
        status: '已立案',
        createdAt: new Date('2025-02-20'),
      },
      {
        id: 'case-3',
        caseNumber: '(2025)京刑初字第001号',
        caseType: '刑事',
        caseName: '公诉机关诉孙七盗窃案',
        plaintiff: '公诉机关',
        defendant: '孙七',
        judge: '陈法官',
        status: '审理中',
        createdAt: new Date('2025-03-10'),
      },
    ]

    let filteredCases = cases
    if (keyword) {
      const keywordStr = (keyword as string).toLowerCase()
      filteredCases = filteredCases.filter(
        (c) =>
          c.caseNumber.toLowerCase().includes(keywordStr) ||
          c.caseName.toLowerCase().includes(keywordStr) ||
          c.plaintiff.toLowerCase().includes(keywordStr) ||
          c.defendant.toLowerCase().includes(keywordStr),
      )
    }
    if (caseType) {
      filteredCases = filteredCases.filter((c) => c.caseType === caseType)
    }
    if (status) {
      filteredCases = filteredCases.filter((c) => c.status === status)
    }

    const pageNum = parseInt(page as string) || 1
    const size = parseInt(pageSize as string) || 10
    const startIndex = (pageNum - 1) * size
    const paginatedCases = filteredCases.slice(startIndex, startIndex + size)

    res.status(200).json({
      success: true,
      data: {
        list: paginatedCases,
        total: filteredCases.length,
        page: pageNum,
        pageSize: size,
      },
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '搜索案件失败',
    })
  }
}
