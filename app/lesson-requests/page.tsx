import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import type { LessonRequestModel, StudentModel } from "@/app/generated/prisma/models";

type RequestWithStudent = LessonRequestModel & { student: Pick<StudentModel, "name"> | null };

const STATUS_LABEL: Record<string, string> = {
  PENDING: "새 신청",
  CONTACTING: "컨택 중",
  MATCHED: "매칭 완료",
  CANCELLED: "취소",
};

const STATUS_COLOR: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  CONTACTING: "bg-blue-100 text-blue-800",
  MATCHED: "bg-green-100 text-green-800",
  CANCELLED: "bg-gray-100 text-gray-500",
};

export default async function LessonRequestsPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const requests = await prisma.lessonRequest.findMany({
    orderBy: { createdAt: "desc" },
    include: { student: { select: { name: true } } },
  });

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">수업 신청 관리</h1>
        <a href="/dashboard" className="text-sm text-gray-500 hover:text-gray-900">← 대시보드</a>
      </div>

      {requests.length === 0 ? (
        <p className="text-gray-500 text-sm">접수된 수업 신청이 없습니다.</p>
      ) : (
        <div className="space-y-3">
          {(requests as RequestWithStudent[]).map((r) => (
            <div key={r.id} className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-gray-900">{r.studentName}</span>
                    {r.grade && <span className="text-sm text-gray-500">{r.grade}</span>}
                    {r.school && <span className="text-sm text-gray-500">· {r.school}</span>}
                  </div>
                  <p className="text-sm text-gray-700">과목: <span className="font-medium">{r.subject}</span></p>
                  {r.preferredTime && <p className="text-sm text-gray-500">희망 시간: {r.preferredTime}</p>}
                  {r.requestNote && <p className="text-sm text-gray-500 mt-1">{r.requestNote}</p>}
                  {r.assignedTeacher && (
                    <p className="text-sm text-blue-600 mt-1">배정 선생님: {r.assignedTeacher}</p>
                  )}
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLOR[r.status]}`}>
                    {STATUS_LABEL[r.status]}
                  </span>
                  <span className="text-xs text-gray-400">
                    {new Date(r.createdAt).toLocaleDateString("ko-KR")}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
