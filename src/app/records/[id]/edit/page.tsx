"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

const EVENT_TYPES = [
  "结婚",
  "生子",
  "乔迁",
  "升学",
  "丧葬",
  "生日",
  "节日",
  "其他",
];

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

export default function EditRecord({ params }: { params: Promise<{ id: string }> }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [record, setRecord] = useState<Record | null>(null);
  const [form, setForm] = useState({
    contactName: "",
    phone: "",
    type: "结婚",
    amount: "",
    direction: "支出",
    date: "",
    remark: "",
  });

  useEffect(() => {
    const id = (async () => {
      const p = await params;
      return p.id;
    })();
    
    id.then(recordId => {
      fetch(`/api/records/${recordId}`)
        .then((res) => res.json())
        .then((data) => {
          setRecord(data);
          setForm({
            contactName: data.contactName,
            phone: data.phone || "",
            type: data.type,
            amount: data.amount.toString(),
            direction: data.direction,
            date: new Date(data.date).toISOString().split("T")[0],
            remark: data.remark || "",
          });
          setLoading(false);
        });
    });
  }, [params]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!record) return;
    
    setSaving(true);

    const res = await fetch(`/api/records/${record.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        amount: parseFloat(form.amount),
      }),
    });

    if (res.ok) {
      router.push("/records");
    }
    setSaving(false);
  };

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>请先登录</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-zinc-400">加载中...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-xl font-bold text-zinc-800">编辑记录</h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-2">
              联系人
            </label>
            <input
              type="text"
              value={form.contactName}
              onChange={(e) => setForm({ ...form, contactName: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-zinc-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-2">
              电话
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-zinc-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-2">
                事件类型
              </label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-zinc-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition"
              >
                {EVENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-2">
                收支方向
              </label>
              <select
                value={form.direction}
                onChange={(e) => setForm({ ...form, direction: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-zinc-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition"
              >
                <option value="支出">支出（送礼）</option>
                <option value="收入">收入（收礼）</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-2">
                金额
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-zinc-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition"
                placeholder="0.00"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-2">
                日期
              </label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-zinc-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-2">
              备注
            </label>
            <textarea
              value={form.remark}
              onChange={(e) => setForm({ ...form, remark: e.target.value })}
              rows={3}
              className="w-full px-4 py-3 rounded-lg border border-zinc-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition"
            />
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="flex-1 py-3 px-4 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-lg transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-3 px-4 bg-amber-500 hover:bg-amber-600 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              {saving ? "保存中..." : "保存"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
