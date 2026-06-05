import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const [pendingCount, studentCount] = await Promise.all([
    prisma.lessonRequest.count({ where: { status: "PENDING" } }),
    prisma.student.count({ where: { archived: false } }),
  ]);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">학생부 관리 대시보드</h1>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500 mb-1">새 수업 신청</p>
          <p className="text-3xl font-bold text-gray-900">{pendingCount}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500 mb-1">전체 학생</p>
          <p className="text-3xl font-bold text-gray-900">{studentCount}</p>
        </div>
      </div>

      <nav className="grid grid-cols-2 gap-3">
        <a href="/lesson-requests" className="bg-white border border-gray-200 rounded-xl p-4 hover:border-gray-400 transition">
          <p className="font-medium text-gray-900">수업 신청 관리</p>
          <p className="text-sm text-gray-500 mt-1">신청 접수 및 선생님 배정</p>
        </a>
        <a href="/students" className="bg-white border border-gray-200 rounded-xl p-4 hover:border-gray-400 transition">
          <p className="font-medium text-gray-900">학생 관리</p>
          <p className="text-sm text-gray-500 mt-1">학생 목록 및 수업 기록</p>
        </a>
      </nav>
    </div>
  );
}
