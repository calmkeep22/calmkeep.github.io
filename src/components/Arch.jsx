/*
 * Architecture diagrams for the featured cases.
 * Boxes sit on a 4-column grid (x = 20, 270, 520, 770; width 210) so edges stay straight.
 * kind: 'mine' (solid), 'team' (dashed), undefined (plain source).
 */
const W = 210
const H = 58
const COL = [20, 270, 520, 770]

const DIAGRAMS = {
  deepgu: {
    label: 'DeepGU 구조. 백엔드가 상태와 미디어 명령을 MySQL에 한 트랜잭션으로 저장하면 outbox 워커가 미디어 서버에 서명된 명령을 전달하고, 미디어 서버 콜백은 version을 비교해 반영한다. AI 워커의 서명된 이벤트는 Redis Streams에 기록돼 SSE로 관제 화면에 전달된다.',
    height: 420,
    legend: ['mine', 'team'],
    boxes: [
      { c: 0, y: 36, label: 'CCTV 영상', note: 'OBS에서 RTMP 송출' },
      { c: 1, y: 36, label: '미디어 서버', note: 'MediaMTX, EC2', kind: 'mine' },
      { c: 3, y: 36, label: '관제 화면', note: 'React', kind: 'mine' },
      { c: 0, y: 176, label: 'outbox 워커', note: '재시도, 상한 넘으면 DEAD', kind: 'mine' },
      { c: 2, y: 176, label: 'AI 워커', note: '이상행동 판정', kind: 'team' },
      { c: 3, y: 176, label: 'Redis Streams', note: '이벤트 기록', kind: 'mine' },
      { c: 0, y: 316, label: 'MySQL', note: '상태와 명령을 한 트랜잭션에', kind: 'mine' },
      { c: 1, y: 316, label: '백엔드', note: 'FastAPI, S3', kind: 'mine' },
    ],
    edges: [
      { d: 'M230 65H270' },
      { d: 'M480 65H770', label: 'WebRTC WHEP 재생', at: [625, 56] },
      { d: 'M455 94V130H625V176', label: 'RTMP 스트림', at: [540, 122] },
      { d: 'M125 176V130H330V94', label: 'HMAC 서명 명령', at: [228, 122] },
      { d: 'M125 316V234', label: '행 잠금으로 선점', at: [137, 280], anchor: 'start' },
      { d: 'M395 94V316', label: '콜백, version 비교', at: [407, 205], anchor: 'start' },
      { d: 'M625 234V280H450V316', label: 'HMAC 서명 이벤트', at: [538, 272] },
      { d: 'M270 345H230' },
      { d: 'M480 345H875V234', label: '이벤트 기록', at: [690, 337] },
      { d: 'M875 176V94', label: 'SSE, Last-Event-ID', at: [863, 140], anchor: 'end' },
    ],
  },
  geomemo: {
    label: 'GeoMemo 구조. 백엔드가 메모를 MySQL에 먼저 저장하고 Amazon SQS에 분석 요청을 발행하면 AI 워커가 결과를 저장한 뒤 메시지를 지운다. 결과가 없는 메모는 복구 릴레이가 다시 발행하고, 계속 실패하는 메시지는 DLQ로 격리된다.',
    height: 420,
    legend: [],
    boxes: [
      { c: 2, y: 20, label: 'DLQ', note: '반복 실패 메시지 격리', kind: 'mine' },
      { c: 0, y: 128, label: '앱', note: '메모 작성, 추천 요청' },
      { c: 1, y: 128, label: '백엔드', note: 'FastAPI', kind: 'mine' },
      { c: 2, y: 128, label: 'Amazon SQS', note: '감정, 인사이트, 추천 큐', kind: 'mine' },
      { c: 3, y: 128, label: 'AI 워커', note: '분석과 추천', kind: 'mine' },
      { c: 0, y: 258, label: 'Redis', note: '추천 상태 5분, 재발행 횟수', kind: 'mine' },
      { c: 1, y: 258, label: 'MySQL', note: '메모, 감정 결과', kind: 'mine' },
      { c: 2, y: 258, label: '복구 릴레이', note: '5분 넘게 결과 없는 메모', kind: 'mine' },
    ],
    edges: [
      { d: 'M230 157H270' },
      { d: 'M480 157H520', label: '발행', at: [500, 148] },
      { d: 'M730 157H770', label: '소비', at: [750, 148] },
      { d: 'M625 128V78', label: '계속 실패하면', at: [637, 108], anchor: 'start' },
      { d: 'M375 186V258', label: '먼저 저장', at: [387, 226], anchor: 'start' },
      { d: 'M300 186V222H125V258', label: 'requestId 상태', at: [212, 214] },
      { d: 'M480 287H520' },
      { d: 'M625 258V186', label: '재발행, 24시간 내 3회', at: [637, 226], anchor: 'start' },
      { d: 'M875 186V340H375V316', label: '결과 저장 후 메시지 삭제, memoId 기준 멱등', at: [625, 360] },
    ],
  },
}

const LEGEND = {
  mine: '본인 담당',
  team: '팀원 담당',
}

export default function Arch({ id }) {
  const g = DIAGRAMS[id]
  const arrow = `${id}-arrow`
  return (
    <figure className="arch">
      <div className="arch__scroll">
        <svg viewBox={`0 0 1000 ${g.height}`} role="img" aria-label={g.label}>
          <defs>
            <marker id={arrow} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 10 5 0 10z" className="arch__head" />
            </marker>
          </defs>

          {g.edges.map((e) => (
            <path
              key={e.d}
              d={e.d}
              className="arch__edge"
              markerEnd={`url(#${arrow})`}
            />
          ))}

          {g.edges.filter((e) => e.label).map((e) => (
            <text
              key={`${e.d}-label`}
              x={e.at[0]}
              y={e.at[1]}
              textAnchor={e.anchor || 'middle'}
              className="arch__edge-label"
            >
              {e.label}
            </text>
          ))}

          {g.boxes.map((b) => {
            const x = COL[b.c]
            return (
              <g key={b.label} className={`arch__box${b.kind ? ` arch__box--${b.kind}` : ''}`}>
                <rect x={x} y={b.y} width={W} height={H} rx="8" />
                <text x={x + W / 2} y={b.y + 25} textAnchor="middle" className="arch__label">{b.label}</text>
                <text x={x + W / 2} y={b.y + 44} textAnchor="middle" className="arch__note">{b.note}</text>
              </g>
            )
          })}
        </svg>
      </div>

      <figcaption className="arch__legend">
        {g.legend.map((k) => (
          <span key={k} className={`arch__legend-item arch__legend-item--${k}`}>
            {LEGEND[k]}
          </span>
        ))}
        <span className="arch__hint" aria-hidden="true">옆으로 밀어서 보기</span>
      </figcaption>
    </figure>
  )
}
