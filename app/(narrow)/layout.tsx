// 기존 화면은 PC 에서도 모바일과 같은 모습을 보여주려고 시안 폭(393px)으로 고정한다.
// 한글 놀이터 화면(/keyboard·/lessons·/games)은 폭에 따라 자판 배열까지 바뀌어야 해서
// 이 고정 밖에 둔다 — 그래서 래퍼가 루트 레이아웃이 아니라 여기에 있다.
// 라우트 그룹이라 주소에는 (narrow) 가 끼지 않는다.
export default function NarrowLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="mx-auto flex w-full max-w-[var(--app-width)] flex-1 flex-col">
      {children}
    </div>
  );
}
