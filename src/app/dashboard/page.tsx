import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { redirect } from "next/navigation";

type RecordType = {
  id: string;
  contactName: string;
  phone: string | null;
  type: string;
  amount: number;
  direction: string;
  date: Date;
  remark: string | null;
};

type RecordTypeMap = Record<string, { income: number; expense: number }>;

export default async function Dashboard() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) {
    redirect("/");
  }

  const records: RecordType[] = await prisma.record.findMany({
    where: { userId: session.user.id },
    orderBy: { date: "desc" },
  });

  const totalIncome = records
    .filter((r) => r.direction === "收入")
    .reduce((sum, r) => sum + r.amount, 0);

  const totalExpense = records
    .filter((r) => r.direction === "支出")
    .reduce((sum, r) => sum + r.amount, 0);

  const typeStats = records.reduce((acc, r) => {
    if (!acc[r.type]) {
      acc[r.type] = { income: 0, expense: 0 };
    }
    if (r.direction === "收入") {
      acc[r.type].income += r.amount;
    } else {
      acc[r.type].expense += r.amount;
    }
    return acc;
  }, {} as RecordTypeMap);

  const contactStats = records.reduce((acc, r) => {
    if (!acc[r.contactName]) {
      acc[r.contactName] = { income: 0, expense: 0 };
    }
    if (r.direction === "收入") {
      acc[r.contactName].income += r.amount;
    } else {
      acc[r.contactName].expense += r.amount;
    }
    return acc;
  }, {} as RecordTypeMap);

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-zinc-800">人情往来统计</h1>
          <div className="flex items-center gap-4">
            <span className="text-zinc-600">欢迎，{session.user.name}</span>
            <Link
              href="/api/auth/signout"
              className="text-sm text-zinc-500 hover:text-zinc-700"
            >
              退出
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <p className="text-sm text-zinc-500 mb-1">总收入</p>
            <p className="text-3xl font-bold text-green-600">
              ¥{totalIncome.toLocaleString()}
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <p className="text-sm text-zinc-500 mb-1">总支出</p>
            <p className="text-3xl font-bold text-red-600">
              ¥{totalExpense.toLocaleString()}
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <p className="text-sm text-zinc-500 mb-1">结余</p>
            <p
              className={`text-3xl font-bold ${
                totalIncome - totalExpense >= 0
                  ? "text-green-600"
                  : "text-red-600"
              }`}
            >
              ¥{(totalIncome - totalExpense).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold mb-4 text-zinc-800">
              按事件类型统计
            </h2>
            <div className="space-y-3">
              {Object.entries(typeStats).map(([type, stats]) => (
                <div key={type} className="flex justify-between items-center">
                  <span className="text-zinc-600">{type}</span>
                  <div className="text-right">
                    <span className="text-green-600 text-sm">
                      收 {stats.income.toLocaleString()}
                    </span>
                    <span className="text-zinc-300 mx-2">/</span>
                    <span className="text-red-600 text-sm">
                      支 {stats.expense.toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
              {Object.keys(typeStats).length === 0 && (
                <p className="text-zinc-400 text-center py-4">暂无数据</p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold mb-4 text-zinc-800">
              按联系人统计
            </h2>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {Object.entries(contactStats)
                .sort((a, b) => (b[1].income + b[1].expense) - (a[1].income + a[1].expense))
                .slice(0, 10)
                .map(([name, stats]) => (
                  <div key={name} className="flex justify-between items-center">
                    <span className="text-zinc-600">{name}</span>
                    <div className="text-right">
                      <span className="text-green-600 text-sm">
                        收 {stats.income.toLocaleString()}
                      </span>
                      <span className="text-zinc-300 mx-2">/</span>
                      <span className="text-red-600 text-sm">
                        支 {stats.expense.toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              {Object.keys(contactStats).length === 0 && (
                <p className="text-zinc-400 text-center py-4">暂无数据</p>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-zinc-800">最近记录</h2>
          <div className="flex gap-3">
            <Link
              href="/records/new"
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg transition-colors"
            >
              新增记录
            </Link>
            <Link
              href="/records"
              className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-lg transition-colors"
            >
              查看全部
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-zinc-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-zinc-500 uppercase">
                  日期
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-zinc-500 uppercase">
                  联系人
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-zinc-500 uppercase">
                  类型
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-zinc-500 uppercase">
                  收支
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-zinc-500 uppercase">
                  金额
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {records.slice(0, 10).map((record) => (
                <tr key={record.id} className="hover:bg-zinc-50">
                  <td className="px-6 py-4 text-sm text-zinc-600">
                    {new Date(record.date).toLocaleDateString("zh-CN")}
                  </td>
                  <td className="px-6 py-4 text-sm text-zinc-800">
                    {record.contactName}
                  </td>
                  <td className="px-6 py-4 text-sm text-zinc-600">
                    {record.type}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        record.direction === "收入"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {record.direction}
                    </span>
                  </td>
                  <td
                    className={`px-6 py-4 text-sm font-medium ${
                      record.direction === "收入"
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {record.direction === "收入" ? "+" : "-"}¥
                    {record.amount.toLocaleString()}
                  </td>
                </tr>
              ))}
              {records.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-8 text-center text-zinc-400"
                  >
                    暂无记录，点击&quot;新增记录&quot;开始
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
