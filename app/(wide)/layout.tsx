import { TtmikFooter } from '@/components/event/TtmikFooter';
import { PlaygroundTabs } from '@/components/playground/PlaygroundTabs';

/**
 * 한글 놀이터 화면(/keyboard·/lessons·/games)의 공통 틀.
 *
 * 기존 화면은 393px 에 고정돼 있지만(app/(narrow)/layout.tsx) 이쪽은 560px 다 —
 * 프로토타입의 .gnav·.kb-compose 가 둘 다 max-width 560px 이다. 폭에 따라 자판
 * 배열까지 바뀌므로 고정 폭을 공유할 수 없어 라우트 그룹을 갈랐다.
 * 푸터는 폭 제한 밖에서 화면 끝까지 채운다.
 */
export default function PlaygroundLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex flex-1 flex-col bg-[#fdfff0] text-[#36454d]">
      <div className="mx-auto flex w-full max-w-[560px] flex-1 flex-col px-4 pt-[44px] pb-[64px]">
        <PlaygroundTabs />
        {children}
      </div>

      <div className="bg-[#36454d] px-4 pt-[55px] pb-[40px]">
        <div className="mx-auto w-[350px] max-w-full">
          <TtmikFooter />
        </div>
      </div>
    </div>
  );
}
