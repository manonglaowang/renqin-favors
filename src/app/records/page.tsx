"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";

interface Record {
  id: string;
  contactName: string;
  phone: string;
  type: string;
  amount: number;
  direction: string;
  date: string;
  remark: string;
}

const EVENT_TYPES = ["全部", "结婚", "生子", "乔迁", "升学", "丧葬", "生日", "节日", "其他"];

export const dynamic = "force-dynamic";

export default function RecordsPage() {
  const { data: session } = useSession();
  const [records, setRecords] = useState<Record[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState("全部");
  const [filterContact, setFilterContact] = useState("");
  const [showIncome, setShowIncome] = useState(true);
  const [showExpense, setShowExpense] = useState(true);

  useEffect(() => {
    fetch("/api/records")
      .then((res) => res.json())
      .then((data) => {
        setRecords(data);
        setLoading(false);
      });
  }, []);

  const filteredRecords = records.filter((r) => {
    if (filterType !== "全部" && r.type !== filterType) return false;
    if (filterContact && !r.contactName.includes(filterContact)) return false;
    if (!showIncome && r.direction === "收入") return false;
    if (!showExpense && r.direction === "支出") return false;
    return true;
  });

  const totalIncome = filteredRecords
    .filter((r) => r.direction === "收入")
    .reduce((sum, r) => sum + r.amount, 0);

  const totalExpense = filteredRecords
    .filter((r) => r.direction === "支出")
    .reduce((sum, r) => sum + r.amount, 0);

  const handleDelete = async (id: string) => {
    if (!confirm("确定删除这条记录吗？")) return;
    
    const res = await fetch(`/api/records/${id}`, { method: "DELETE" });
    if (res.ok) {
      setRecords(records.filter((r) => r.id !== id));
    }
  };

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>请先登录</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-zinc-800">记录列表</h1>
          <Link
            href="/dashboard"
            className="text-zinc-600 hover:text-zinc-800"
          >
            返回首页
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm text-zinc-500 mb-1">事件类型</label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-zinc-300"
              >
                {EVENT_TYPES.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-zinc-500 mb-1">联系人</label>
              <input
                type="text"
                value={filterContact}
                onChange={(e) => setFilterContact(e.target.value)}
                placeholder="搜索联系人"
                className="w-full px-3 py-2 rounded-lg border border-zinc-300"
              />
            </div>
            <div>
              <label className="block text-sm text-zinc-500 mb-1">收支筛选</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowIncome(!showIncome)}
                  className={`flex-1 py-2 px-3 rounded-lg text-sm ${
                    showIncome ? "bg-green-100 text-green-700" : "bg-zinc-100 text-zinc-400"
                  }`}
                >
                  收入 {showIncome && `¥${totalIncome.toLocaleString()}`}
                </button>
                <button
                  onClick={() => setShowExpense(!showExpense)}
                  className={`flex-1 py-2 px-3 rounded-lg text-sm ${
                    showExpense ? "bg-red-100 text-red-700" : "bg-zinc-100 text-zinc-400"
                  }`}
                >
                  支出 {showExpense && `¥${totalExpense.toLocaleString()}`}
                </button>
              </div>
            </div>
            <div className="flex items-end">
              <Link
                href="/records/new"
                className="w-full py-2 px-4 bg-amber-500 hover:bg-amber-600 text-white text-center rounded-lg transition-colors"
              >
                新增记录
              </Link>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8 text-zinc-400">加载中...</div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-zinc-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">日期</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">联系人</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">电话</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">类型</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">收支</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">金额</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">备注</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-zinc-500 uppercase">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filteredRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-zinc-50">
                    <td className="px-4 py-3 text-sm text-zinc-600">
                      {new Date(record.date).toLocaleDateString("zh-CN")}
                    </td>
                    <td className="px-4 py-3 text-sm text-zinc-800">{record.contactName}</td>
                    <td className="px-4 py-3 text-sm text-zinc-600">{record.phone}</td>
                    <td className="px-4 py-3 text-sm text-zinc-600">{record.type}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`px-2 py-1 rounded text-xs ${
                        record.direction === "收入" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                      }`}>
                        {record.direction}
                      </span>
                    </td>
                    <td className={`px-4 py-3 text-sm font-medium ${
                      record.direction === "收入" ? "text-green-600" : "text-red-600"
                    }`}>
                      {record.direction === "收入" ? "+" : "-"}¥{record.amount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-sm text-zinc-500 max-w-xs truncate">{record.remark}</td>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex gap-2">
                        <Link
                          href={`/records/${record.id}/edit`}
                          className="text-amber-600 hover:text-amber-700"
                        >
                          编辑
                        </Link>
                        <button
                          onClick={() => handleDelete(record.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          删除
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredRecords.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-zinc-400">
                      暂无记录
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
