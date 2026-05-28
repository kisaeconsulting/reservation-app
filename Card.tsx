"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/Button";
import { Card, CardContent } from "@/components/Card";
import { END_DATE, START_DATE, formatDate, getDateRange } from "@/lib/date";

type SlotStatus = "available" | "booked";

type ReservationSlot = {
  id: number;
  date: string;
  time: string;
  teacher: string;
  status: SlotStatus;
  memo: string;
};

const STORAGE_KEY = "internal-reservation-slots-v1";
const LOGIN_KEY = "internal-reservation-login-v1";
const STAFF_PASSWORD = process.env.NEXT_PUBLIC_STAFF_PASSWORD || "1234";

const seedSlots: ReservationSlot[] = [
  { id: 1, date: "2026-07-11", time: "10:00", teacher: "김하나", status: "available", memo: "" },
  { id: 2, date: "2026-07-11", time: "11:00", teacher: "김하나", status: "booked", memo: "예약 완료" },
  { id: 3, date: "2026-07-12", time: "14:00", teacher: "박민준", status: "available", memo: "" },
  { id: 4, date: "2026-07-15", time: "10:30", teacher: "이서연", status: "available", memo: "" },
  { id: 5, date: "2026-08-01", time: "15:00", teacher: "박민준", status: "available", memo: "" },
  { id: 6, date: "2026-09-08", time: "13:00", teacher: "김하나", status: "available", memo: "" },
];

function StatusBadge({ status }: { status: SlotStatus }) {
  const booked = status === "booked";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${booked ? "bg-slate-200 text-slate-600" : "bg-emerald-100 text-emerald-700"}`}>
      {booked ? <Lock className="h-3 w-3" /> : <CheckCircle2 className="h-3 w-3" />}
      {booked ? "예약 완료" : "예약 가능"}
    </span>
  );
}

export default function Home() {
  const allDates = useMemo(() => getDateRange(START_DATE, END_DATE), []);
  const [slots, setSlots] = useState<ReservationSlot[]>(seedSlots);
  const [selectedDate, setSelectedDate] = useState(START_DATE);
  const [teacherFilter, setTeacherFilter] = useState("전체");
  const [newSlot, setNewSlot] = useState({ date: START_DATE, time: "09:00", teacher: "" });
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  useEffect(() => {
    const savedSlots = window.localStorage.getItem(STORAGE_KEY);
    const savedLogin = window.localStorage.getItem(LOGIN_KEY);
    if (savedSlots) setSlots(JSON.parse(savedSlots));
    if (savedLogin === "true") setIsLoggedIn(true);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(slots));
  }, [slots]);

  const selectedIndex = allDates.indexOf(selectedDate);
  const visibleDates = allDates.slice(Math.max(0, selectedIndex - 3), Math.min(allDates.length, selectedIndex + 4));

  const teachers = useMemo(() => ["전체", ...Array.from(new Set(slots.map((s) => s.teacher)))], [slots]);

  const filteredSlots = useMemo(() => {
    return slots
      .filter((slot) => slot.date === selectedDate)
      .filter((slot) => teacherFilter === "전체" || slot.teacher === teacherFilter)
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [slots, selectedDate, teacherFilter]);

  const stats = useMemo(() => {
    const periodSlots = slots.filter((s) => s.date >= START_DATE && s.date <= END_DATE);
    const daySlots = slots.filter((s) => s.date === selectedDate);
    return {
      periodTotal: periodSlots.length,
      dayTotal: daySlots.length,
      available: daySlots.filter((s) => s.status === "available").length,
      booked: daySlots.filter((s) => s.status === "booked").length,
    };
  }, [slots, selectedDate]);

  const login = () => {
    if (password !== STAFF_PASSWORD) {
      setLoginError("비밀번호가 맞지 않습니다.");
      return;
    }
    setIsLoggedIn(true);
    window.localStorage.setItem(LOGIN_KEY, "true");
  };

  const logout = () => {
    setIsLoggedIn(false);
    window.localStorage.removeItem(LOGIN_KEY);
  };

  const bookSlot = (slotId: number) => {
    setSlots((prev) => prev.map((slot) => (slot.id === slotId ? { ...slot, status: "booked", memo: "예약 완료" } : slot)));
  };

  const reopenSlot = (slotId: number) => {
    setSlots((prev) => prev.map((slot) => (slot.id === slotId ? { ...slot, status: "available", memo: "" } : slot)));
  };

  const deleteSlot = (slotId: number) => {
    setSlots((prev) => prev.filter((slot) => slot.id !== slotId));
  };

  const addSlot = () => {
    const teacher = newSlot.teacher.trim();
    if (!newSlot.date || !newSlot.time || !teacher) return;
    if (newSlot.date < START_DATE || newSlot.date > END_DATE) return;

    const exists = slots.some((slot) => slot.date === newSlot.date && slot.time === newSlot.time && slot.teacher === teacher);
    if (exists) return;

    setSlots((prev) => [
      ...prev,
      { id: Date.now(), date: newSlot.date, time: newSlot.time, teacher, status: "available", memo: "" },
    ]);
    setSelectedDate(newSlot.date);
    setNewSlot({ ...newSlot, teacher: "" });
  };

  if (!isLoggedIn) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6 text-slate-900">
        <Card className="w-full max-w-md rounded-3xl">
          <CardContent className="space-y-5 p-7">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">내부 예약 시스템</h1>
              <p className="mt-2 text-sm text-slate-600">직원 전용 페이지입니다. 기본 비밀번호는 1234입니다.</p>
            </div>
            <input
              type="password"
              className="w-full rounded-xl border bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-slate-300"
              placeholder="비밀번호 입력"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setLoginError("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") login();
              }}
            />
            {loginError && <p className="text-sm text-red-600">{loginError}</p>}
            <Button className="w-full py-3" onClick={login}>입장하기</Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 p-4 text-slate-900 md:p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">2026.07.11 ~ 2026.09.08 · 내부 직원용</p>
            <h1 className="text-3xl font-bold tracking-tight">예약 시간 관리</h1>
            <p className="mt-2 text-slate-600">날짜별 가능 시간과 선생님을 등록하고, 예약 완료 시 해당 시간은 닫힙니다.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Card>
              <CardContent className="flex gap-5 p-4 text-center">
                <div><div className="text-2xl font-bold">{stats.periodTotal}</div><div className="text-xs text-slate-500">기간 전체</div></div>
                <div><div className="text-2xl font-bold">{stats.dayTotal}</div><div className="text-xs text-slate-500">선택일</div></div>
                <div><div className="text-2xl font-bold text-emerald-600">{stats.available}</div><div className="text-xs text-slate-500">가능</div></div>
                <div><div className="text-2xl font-bold text-slate-500">{stats.booked}</div><div className="text-xs text-slate-500">완료</div></div>
              </CardContent>
            </Card>
            <Button variant="outline" onClick={logout}>로그아웃</Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-[1fr_380px]">
          <Card>
            <CardContent className="space-y-4 p-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-2 text-lg font-semibold"><CalendarDays className="h-5 w-5" />{formatDate(selectedDate)} 예약 슬롯</div>
                <div className="flex gap-2">
                  <Button variant="outline" disabled={selectedIndex <= 0} onClick={() => setSelectedDate(allDates[selectedIndex - 1])}><ChevronLeft className="h-4 w-4" /></Button>
                  <Button variant="outline" disabled={selectedIndex >= allDates.length - 1} onClick={() => setSelectedDate(allDates[selectedIndex + 1])}><ChevronRight className="h-4 w-4" /></Button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {visibleDates.map((date) => (
                  <Button key={date} variant={selectedDate === date ? "default" : "outline"} onClick={() => setSelectedDate(date)}>{formatDate(date)}</Button>
                ))}
              </div>

              <div className="flex items-center gap-2 rounded-xl border bg-white px-3 py-2">
                <Search className="h-4 w-4 text-slate-400" />
                <select className="w-full bg-transparent text-sm outline-none" value={teacherFilter} onChange={(e) => setTeacherFilter(e.target.value)}>
                  {teachers.map((teacher) => <option key={teacher} value={teacher}>{teacher}</option>)}
                </select>
              </div>

              <div className="space-y-3">
                {filteredSlots.length === 0 ? (
                  <div className="rounded-2xl border border-dashed bg-white p-8 text-center text-slate-500">등록된 가능 시간이 없습니다.</div>
                ) : filteredSlots.map((slot) => (
                  <div key={slot.id} className={`flex flex-col gap-3 rounded-2xl border bg-white p-4 md:flex-row md:items-center md:justify-between ${slot.status === "booked" ? "opacity-60" : ""}`}>
                    <div className="flex flex-wrap items-center gap-4">
                      <div className="flex items-center gap-2 font-semibold"><Clock className="h-4 w-4 text-slate-500" />{slot.time}</div>
                      <div className="flex items-center gap-2 text-slate-700"><UserRound className="h-4 w-4 text-slate-500" />{slot.teacher}</div>
                      <StatusBadge status={slot.status} />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {slot.status === "available" ? <Button onClick={() => bookSlot(slot.id)}>예약 완료</Button> : <Button variant="outline" onClick={() => reopenSlot(slot.id)}>다시 열기</Button>}
                      <Button variant="ghost" onClick={() => deleteSlot(slot.id)}><Trash2 className="h-4 w-4" />삭제</Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-4 p-5">
              <div className="flex items-center gap-2 text-lg font-semibold"><Plus className="h-5 w-5" />가능 시간 등록</div>
              <div className="space-y-3">
                <label className="block text-sm font-medium text-slate-600">날짜</label>
                <input type="date" min={START_DATE} max={END_DATE} className="w-full rounded-xl border bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-slate-300" value={newSlot.date} onChange={(e) => setNewSlot({ ...newSlot, date: e.target.value })} />
                <label className="block text-sm font-medium text-slate-600">시간</label>
                <input type="time" className="w-full rounded-xl border bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-slate-300" value={newSlot.time} onChange={(e) => setNewSlot({ ...newSlot, time: e.target.value })} />
                <label className="block text-sm font-medium text-slate-600">선생님명</label>
                <input className="w-full rounded-xl border bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-slate-300" placeholder="예: 김하나" value={newSlot.teacher} onChange={(e) => setNewSlot({ ...newSlot, teacher: e.target.value })} />
                <Button className="w-full" onClick={addSlot}>등록하기</Button>
              </div>
              <div className="rounded-2xl bg-slate-100 p-4 text-sm text-slate-600">
                현재 버전은 브라우저 저장 방식입니다. 여러 직원이 같은 데이터를 공유하려면 Supabase DB 연결을 추가하면 됩니다.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
