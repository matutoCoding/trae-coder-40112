import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('开始填充初始数据...');

  const hashedPassword = await bcrypt.hash('123456', 10);

  const users = await prisma.user.createMany({
    data: [
      {
        username: 'admin',
        password: hashedPassword,
        name: '系统管理员',
        role: 'admin',
        department: '信息科',
        isActive: true,
      },
      {
        username: 'roomadmin',
        password: hashedPassword,
        name: '调解室管理员',
        role: 'room_admin',
        department: '立案庭',
        isActive: true,
      },
      {
        username: 'judge1',
        password: hashedPassword,
        name: '张法官',
        role: 'judge',
        department: '民一庭',
        isActive: true,
      },
      {
        username: 'judge2',
        password: hashedPassword,
        name: '李法官',
        role: 'judge',
        department: '民二庭',
        isActive: true,
      },
      {
        username: 'clerk1',
        password: hashedPassword,
        name: '王书记员',
        role: 'clerk',
        department: '民一庭',
        isActive: true,
      },
    ],
  });
  console.log(`已创建 ${users.count} 个用户`);

  const createdUsers = await prisma.user.findMany();
  const adminUser = createdUsers.find((u) => u.username === 'admin')!;
  const judge1 = createdUsers.find((u) => u.username === 'judge1')!;

  const rooms = await prisma.mediationRoom.createMany({
    data: [
      {
        name: '调解一室',
        location: 'A座3楼301',
        capacity: 10,
        facilities: JSON.stringify(['投影仪', '白板', '视频会议系统', '录音设备']),
        status: 'active',
        description: '大型调解室，适合多人参与的复杂案件调解',
      },
      {
        name: '调解二室',
        location: 'A座3楼302',
        capacity: 6,
        facilities: JSON.stringify(['投影仪', '白板', '录音设备']),
        status: 'active',
        description: '中型调解室，适合一般案件调解',
      },
      {
        name: '调解三室',
        location: 'A座3楼303',
        capacity: 4,
        facilities: JSON.stringify(['白板', '录音设备']),
        status: 'active',
        description: '小型调解室，适合简单案件调解',
      },
    ],
  });
  console.log(`已创建 ${rooms.count} 个调解室`);

  const createdRooms = await prisma.mediationRoom.findMany();
  const room1 = createdRooms[0];
  const room2 = createdRooms[1];

  const cycleRules = await prisma.cycleRule.createMany({
    data: [
      {
        name: '调解一室工作日规则',
        roomId: room1.id,
        weeklySchedule: JSON.stringify({
          schedule: [
            {
              dayOfWeek: 1,
              timeSlots: [
                { startTime: '09:00', endTime: '11:30' },
                { startTime: '14:00', endTime: '16:30' },
              ],
            },
            {
              dayOfWeek: 2,
              timeSlots: [
                { startTime: '09:00', endTime: '11:30' },
                { startTime: '14:00', endTime: '16:30' },
              ],
            },
            {
              dayOfWeek: 3,
              timeSlots: [
                { startTime: '09:00', endTime: '11:30' },
                { startTime: '14:00', endTime: '16:30' },
              ],
            },
            {
              dayOfWeek: 4,
              timeSlots: [
                { startTime: '09:00', endTime: '11:30' },
                { startTime: '14:00', endTime: '16:30' },
              ],
            },
            {
              dayOfWeek: 5,
              timeSlots: [
                { startTime: '09:00', endTime: '11:30' },
                { startTime: '14:00', endTime: '16:00' },
              ],
            },
          ],
        }),
        effectiveFrom: new Date('2026-01-01'),
        isActive: true,
      },
      {
        name: '调解二室工作日规则',
        roomId: room2.id,
        weeklySchedule: JSON.stringify({
          schedule: [
            {
              dayOfWeek: 1,
              timeSlots: [
                { startTime: '09:00', endTime: '12:00' },
                { startTime: '13:30', endTime: '17:00' },
              ],
            },
            {
              dayOfWeek: 2,
              timeSlots: [
                { startTime: '09:00', endTime: '12:00' },
                { startTime: '13:30', endTime: '17:00' },
              ],
            },
            {
              dayOfWeek: 3,
              timeSlots: [
                { startTime: '09:00', endTime: '12:00' },
              ],
            },
            {
              dayOfWeek: 4,
              timeSlots: [
                { startTime: '09:00', endTime: '12:00' },
                { startTime: '13:30', endTime: '17:00' },
              ],
            },
            {
              dayOfWeek: 5,
              timeSlots: [
                { startTime: '09:00', endTime: '12:00' },
                { startTime: '13:30', endTime: '16:30' },
              ],
            },
          ],
        }),
        effectiveFrom: new Date('2026-01-01'),
        isActive: true,
      },
    ],
  });
  console.log(`已创建 ${cycleRules.count} 个周期规则`);

  const createdRules = await prisma.cycleRule.findMany();
  const rule1 = createdRules[0];
  const rule2 = createdRules[1];

  const today = new Date();
  const slotsData = [];

  for (let i = 0; i < 14; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    const dayOfWeek = date.getDay();

    if (dayOfWeek >= 1 && dayOfWeek <= 5) {
      slotsData.push({
        roomId: room1.id,
        date: date,
        startTime: '09:00',
        endTime: '11:30',
        status: 'available',
        generatedFrom: rule1.id,
      });
      slotsData.push({
        roomId: room1.id,
        date: date,
        startTime: '14:00',
        endTime: '16:30',
        status: 'available',
        generatedFrom: rule1.id,
      });

      slotsData.push({
        roomId: room2.id,
        date: date,
        startTime: '09:00',
        endTime: '12:00',
        status: 'available',
        generatedFrom: rule2.id,
      });
      slotsData.push({
        roomId: room2.id,
        date: date,
        startTime: '13:30',
        endTime: '17:00',
        status: 'available',
        generatedFrom: rule2.id,
      });
    }
  }

  const slots = await prisma.availableSlot.createMany({
    data: slotsData,
  });
  console.log(`已创建 ${slots.count} 个可约时段`);

  const approvalRoutes = await prisma.approvalRoute.createMany({
    data: [
      {
        name: '小额案件审批流程',
        description: '适用于标的额10万元以下的简单案件',
        conditions: JSON.stringify({
          conditions: [
            {
              field: 'amount',
              operator: 'lt',
              value: 100000,
            },
          ],
        }),
        isDefault: false,
        isActive: true,
      },
      {
        name: '普通案件审批流程',
        description: '适用于标的额10万元以上100万元以下的普通案件',
        conditions: JSON.stringify({
          conditions: [
            {
              field: 'amount',
              operator: 'gte',
              value: 100000,
            },
            {
              field: 'amount',
              operator: 'lt',
              value: 1000000,
            },
          ],
        }),
        isDefault: true,
        isActive: true,
      },
      {
        name: '大额案件审批流程',
        description: '适用于标的额100万元以上的重大复杂案件',
        conditions: JSON.stringify({
          conditions: [
            {
              field: 'amount',
              operator: 'gte',
              value: 1000000,
            },
          ],
        }),
        isDefault: false,
        isActive: true,
      },
    ],
  });
  console.log(`已创建 ${approvalRoutes.count} 条审批路由`);

  const createdRoutes = await prisma.approvalRoute.findMany();
  const route1 = createdRoutes[0];
  const route2 = createdRoutes[1];
  const route3 = createdRoutes[2];

  const approvalBranches = await prisma.approvalBranch.createMany({
    data: [
      {
        routeId: route1.id,
        name: '小额案件简易分支',
        conditions: JSON.stringify({
          conditions: [],
        }),
        steps: JSON.stringify({
          steps: [
            {
              order: 1,
              role: 'room_admin',
              stepName: '调解室管理员审批',
            },
          ],
        }),
      },
      {
        routeId: route2.id,
        name: '普通案件标准分支',
        conditions: JSON.stringify({
          conditions: [],
        }),
        steps: JSON.stringify({
          steps: [
            {
              order: 1,
              role: 'room_admin',
              stepName: '调解室管理员初审',
            },
            {
              order: 2,
              role: 'judge',
              userId: judge1.id,
              stepName: '审判长复核',
            },
          ],
        }),
      },
      {
        routeId: route3.id,
        name: '大额案件严格分支',
        conditions: JSON.stringify({
          conditions: [],
        }),
        steps: JSON.stringify({
          steps: [
            {
              order: 1,
              role: 'room_admin',
              stepName: '调解室管理员初审',
            },
            {
              order: 2,
              role: 'judge',
              stepName: '审判长复核',
            },
            {
              order: 3,
              role: 'admin',
              userId: adminUser.id,
              stepName: '庭长终审',
            },
          ],
        }),
      },
    ],
  });
  console.log(`已创建 ${approvalBranches.count} 个审批分支`);

  const cases = await prisma.caseInfo.createMany({
    data: [
      {
        caseNumber: '(2026)京0101民初1001号',
        caseType: '民间借贷纠纷',
        caseName: '张三诉李四民间借贷纠纷案',
        amount: 50000,
        plaintiff: '张三',
        defendant: '李四',
        judge: '张法官',
        status: '审理中',
      },
      {
        caseNumber: '(2026)京0101民初1002号',
        caseType: '买卖合同纠纷',
        caseName: '甲公司诉乙公司买卖合同纠纷案',
        amount: 250000,
        plaintiff: '甲科技有限公司',
        defendant: '乙贸易有限公司',
        judge: '李法官',
        status: '审理中',
      },
      {
        caseNumber: '(2026)京0101民初1003号',
        caseType: '离婚纠纷',
        caseName: '王某诉赵某离婚纠纷案',
        plaintiff: '王某',
        defendant: '赵某',
        judge: '张法官',
        status: '审理中',
      },
      {
        caseNumber: '(2026)京0101民初1004号',
        caseType: '建设工程施工合同纠纷',
        caseName: '丙建设公司诉丁地产公司建设工程施工合同纠纷案',
        amount: 5000000,
        plaintiff: '丙建设工程有限公司',
        defendant: '丁房地产开发有限公司',
        judge: '李法官',
        status: '审理中',
      },
      {
        caseNumber: '(2026)京0101民初1005号',
        caseType: '劳动争议',
        caseName: '陈某诉某公司劳动争议案',
        amount: 80000,
        plaintiff: '陈某',
        defendant: '某信息技术有限公司',
        judge: '张法官',
        status: '审理中',
      },
    ],
  });
  console.log(`已创建 ${cases.count} 个案件`);

  console.log('数据填充完成！');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
