'use client'
import { useState } from 'react'

export default function Home() {
  const [slots, setSlots] = useState([
    { id: 1, date: '2026-07-11', time: '10:00', teacher: '김하나', booked: false },
    { id: 2, date: '2026-07-11', time: '11:00', teacher: '박민준', booked: true },
  ])

  const toggle = (id) => {
    setSlots(prev =>
      prev.map(s =>
        s.id === id ? { ...s, booked: !s.booked } : s
      )
    )
  }

  return (
    <main style={{maxWidth:900,margin:'40px auto',padding:20}}>
      <h1 style={{fontSize:32}}>내부 예약 시스템</h1>
      <p>기간: 2026.07.11 ~ 2026.09.08</p>

      <div style={{display:'grid',gap:16,marginTop:30}}>
        {slots.map(slot => (
          <div key={slot.id} style={{
            background:'white',
            border:'1px solid #ddd',
            borderRadius:16,
            padding:20,
            display:'flex',
            justifyContent:'space-between',
            alignItems:'center'
          }}>
            <div>
              <div><b>{slot.date}</b></div>
              <div>{slot.time}</div>
              <div>{slot.teacher}</div>
            </div>

            <button
              onClick={() => toggle(slot.id)}
              style={{
                border:'none',
                borderRadius:10,
                padding:'10px 16px',
                cursor:'pointer',
                background: slot.booked ? '#e5e7eb' : '#111827',
                color: slot.booked ? '#111827' : 'white'
              }}
            >
              {slot.booked ? '예약완료' : '예약가능'}
            </button>
          </div>
        ))}
      </div>
    </main>
  )
}