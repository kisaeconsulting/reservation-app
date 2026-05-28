export const metadata = {
  title: 'Reservation App',
  description: 'Internal reservation system'
}

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body style={{margin:0,fontFamily:'Arial',background:'#f8fafc'}}>
        {children}
      </body>
    </html>
  )
}