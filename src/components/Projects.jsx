import GithubIcon from './GithubIcon'
import Arch from './Arch'

const FEATURED = [
  {
    id: 'deepgu',
    title: 'DeepGU',
    subtitle: 'VLM 기반 실시간 CCTV 이상행동 분석 플랫폼',
    meta: ['팀 프로젝트, 캡스톤 디자인', '백엔드, 미디어 서버, 실시간 알림'],
    arch: 'deepgu',
    desc: 'CCTV 영상을 실시간으로 받아 AI가 이상행동을 판정하고 관제 화면에 알리는 플랫폼이다. 백엔드, 미디어 서버, 실시간 알림을 맡았고 AI 파이프라인은 AI 팀원이 담당했다. 영상은 WHEP으로 WebRTC 재생하고, 스트림 상태는 백엔드와 미디어 서버 사이의 네트워크 실패와 순서 역전을 견디도록 설계했다.',
    problems: [
      {
        title: 'DB에는 시작인데 스트림은 없는 상태',
        rows: [
          { tag: '문제', text: 'DB 트랜잭션 안에서 미디어 서버를 HTTP로 바로 호출해서, 한쪽만 성공하거나 응답이 유실되면 DB와 실제 스트림이 어긋났다.' },
          { tag: '해결', key: true, items: [
            '원하는 상태와 미디어 명령을 같은 트랜잭션에 outbox로 저장',
            '별도 워커가 행 잠금으로 명령을 가져가 미디어 서버에 최소 한 번 전달',
            '실패하면 지수 백오프로 재시도하고, 상한을 넘으면 DEAD로 격리',
          ] },
        ],
      },
      {
        title: '늦게 온 응답이 꺼진 스트림을 되살리는 문제',
        rows: [
          { tag: '문제', text: '중지한 뒤에 오래된 START 응답이 도착하면 꺼진 스트림이 다시 켜질 수 있었다.' },
          { tag: '해결', key: true, items: [
            '명령마다 operation ID와 version을 부여',
            '카메라의 최신 version보다 오래된 응답은 무시',
            '새 명령으로 대체된 작업은 SUPERSEDED로 종료',
          ] },
        ],
        links: [
          { label: 'outbox 워커 코드', href: 'https://github.com/calmkeep22/2026-1-CECD2-1-Deepgu-06/blob/main/BE/app/services/stream_outbox_service.py' },
        ],
      },
      {
        title: '재연결한 관제 화면이 놓치는 알림',
        rows: [
          { tag: '문제', text: '알림을 프로세스 메모리의 asyncio.Queue로 보내서, 서버가 재시작되거나 인스턴스가 늘면 이벤트가 사라지고 끊긴 동안의 알림은 되찾을 수 없었다.' },
          { tag: '해결', key: true, items: [
            '이벤트를 Redis Streams에 기록',
            'SSE의 Last-Event-ID를 cursor로 삼아, 다시 연결하면 마지막으로 받은 이벤트 다음부터 전송',
          ] },
        ],
      },
      {
        title: 'URL에 남는 토큰과 위조된 내부 콜백',
        rows: [
          { tag: '문제', text: 'SSE 주소에 로그인 JWT를 넣으면 HTTPS를 써도 서버 로그와 브라우저 기록에 남는다. 내부 콜백도 호출 주체와 재전송을 확인할 수단이 필요했다.' },
          { tag: '해결', key: true, items: [
            'JWT 인증 뒤 짧게 사는 일회용 티켓만 주소에 사용하고, Redis에는 SHA-256 해시만 저장해 GETDEL로 한 번만 소비',
            'Redis 장애 시 인증을 건너뛰지 않고 연결 거부',
            '내부 콜백은 method, path, body 해시, timestamp, nonce를 HMAC으로 서명하고, nonce를 Redis에 기록해 재전송 거부',
          ] },
        ],
      },
    ],
    metrics: [
      { value: '50건', label: 'outbox 워커가 한 번에 처리하는 명령' },
      { value: '8회', label: '명령 재시도 상한, 넘으면 DEAD' },
      { value: '1~300초', label: '지수 백오프 대기 범위' },
    ],
    metricsNote: '설정값은 저장소 BE/app/core/config.py 기준이며, 운영 부하에 맞춰 환경변수로 바꿀 수 있다.',
    github: 'https://github.com/calmkeep22/2026-1-CECD2-1-Deepgu-06',
    tech: ['Python', 'FastAPI', 'MediaMTX', 'WebRTC', 'SSE', 'Redis Streams', 'MySQL', 'AWS EC2'],
  },
  {
    id: 'geomemo',
    title: 'GeoMemo',
    subtitle: '위치 기반 감정 기록과 맞춤 장소 추천 플랫폼',
    meta: ['팀 프로젝트, 2025 OSS', '백엔드, AI 파이프라인, 인프라'],
    arch: 'geomemo',
    desc: '위치와 함께 기록한 감정을 분석해 주간 인사이트와 맞춤 장소를 추천하는 서비스다. AI 분석은 Amazon SQS로 분리했고, 중복 전달, 발행 유실, 반복 실패를 복구하는 흐름을 통합 테스트로 확인했다.',
    problems: [
      {
        title: '분석을 기다리던 기록 API',
        rows: [
          { tag: '문제', text: '기록 API가 LLM 감정 분석이 끝날 때까지 응답을 기다리고 있었다.' },
          { tag: '해결', key: true, items: [
            '메모를 MySQL에 먼저 저장하고 분석 요청은 Amazon SQS로 넘겨 바로 응답',
            '감정 분석, 주간 인사이트, 장소 추천은 큐를 나눠 한 작업이 밀려도 다른 작업은 진행',
            '추천은 UUID requestId를 본문과 correlation_id 속성에 함께 싣고, Redis에 PENDING, DONE, FAILED 상태를 5분간 보관해 자기 요청의 결과만 조회',
          ] },
        ],
      },
      {
        title: '같은 메시지가 두 번 오면',
        rows: [
          { tag: '문제', text: 'SQS는 최소 한 번 전달이라, 워커가 결과를 저장하고 메시지를 지우기 전에 죽으면 visibility timeout 뒤 같은 메모가 다시 온다.' },
          { tag: '해결', key: true, items: [
            '정확히 한 번 전달을 가정하지 않고 중복을 정상 상황으로 처리',
            '결과를 저장한 다음에만 메시지 삭제',
            'memoId 기준으로 기존 결과는 갱신하고 없을 때만 생성해, 두 번 처리해도 한 행만 남김',
          ] },
        ],
      },
      {
        title: '메모는 저장됐는데 발행이 실패하면',
        rows: [
          { tag: '문제', text: '메모 저장과 SQS 발행은 한 트랜잭션으로 묶이지 않아, 발행만 실패하면 분석 요청이 사라진다.' },
          { tag: '해결', key: true, items: [
            '5분이 지나도 감정 결과가 없는 메모를 주기적으로 찾아 다시 발행하는 복구 릴레이',
            'Redis 카운터로 메모당 24시간 안에 3번까지만 재발행',
            '계속 실패하는 메시지는 DLQ로 보내 뒤의 정상 작업을 막지 않음',
          ] },
          { tag: '남은 과제', text: '릴레이는 저장과 발행을 원자적으로 묶는 outbox가 아니라서 스캔 전까지 유실 감지가 늦다. 신뢰성 요구가 커지면 outbox 테이블로 옮길 계획이다.' },
        ],
        links: [
          { label: '구현 코드', href: 'https://github.com/calmkeep22/GeoMemo-Backend/blob/dev/core/mq.py' },
          { label: '통합 테스트', href: 'https://github.com/calmkeep22/GeoMemo-Backend/blob/dev/tests/integration/test_mq_flows.py' },
        ],
      },
    ],
    metrics: [
      { value: '6개', label: '통합 테스트로 확인한 메시지 흐름' },
      { value: '5분', label: '결과가 없으면 재발행하기 전 유예 시간' },
      { value: '3회', label: '메모당 재발행 상한, 24시간 안' },
    ],
    metricsNote: '통합 테스트는 MySQL, Redis, ElasticMQ(SQS 호환)를 함께 띄우고 모델 추론만 가짜 워커로 바꿔 돌린다. 수치는 저장소 core/mq.py와 tests/integration 기준이다.',
    github: 'https://github.com/calmkeep22/GeoMemo-Backend',
    tech: ['FastAPI', 'Amazon SQS', 'Redis', 'MySQL', 'pytest', 'AWS'],
  },
]

const ADDITIONAL = [
  {
    id: 'rag-reviewer',
    title: 'RAG Code Reviewer',
    subtitle: '코드베이스와 공식문서를 함께 검색하는 근거 기반 코드 리뷰 시스템',
    meta: ['개인 프로젝트', 'RAG 설계, 백엔드, 검색 품질 평가'],
    summary: '프로젝트 코드와 공식문서를 함께 검색해 답변마다 코드 위치와 문서 출처를 붙인다. Dense 검색이 놓치던 함수명과 에러 코드 질문을 BM25 하이브리드로 잡았다. Recall@5 0.971은 같고 MRR은 0.856에서 0.823으로 내려갔지만, 식별자를 놓치는 쪽이 더 치명적이라 이 구조를 택했다.',
    github: 'https://github.com/calmkeep22/langchain',
    tech: ['FastAPI', 'LangChain', 'Chroma', 'SQLite FTS5', 'BM25'],
  },
  {
    id: 'openstock',
    title: 'OpenStock Access',
    subtitle: '시각장애인과 저시력 사용자를 위한 접근성 주식 모의투자 앱',
    meta: ['오픈소스 팀 프로젝트, 2026 OSS', '접근성, 아키텍처, AI 연동'],
    summary: '3인 팀에서 멀티모듈 구조, 접근성 UI, 음성 명령, AI 서비스 연동을 맡았다. 문장마다 0.97초씩 걸리던 TTS 기동을 상주 프로세스로 바꿔 한 번으로 줄였고, CSS 전체의 대비를 자동 계산해 고대비 모드에서 깨지던 규칙 117개를 찾아 고쳤다.',
    github: 'https://github.com/calmkeep22/2026-OSS-PROJECT',
    tech: ['Java 17', 'JavaFX', 'Python', 'Whisper', 'SQLite'],
  },
  {
    id: 'maeumnaru',
    title: 'MaeumNaru',
    subtitle: '감정 일기와 마음 건강 관리를 위한 웹 플랫폼',
    meta: ['팀 프로젝트', '백엔드, 인증, 스토리지, AI 연동'],
    summary: 'KoBERT 감정 분류 서버를 Spring Boot 백엔드에서 분리해 REST로 연동했다. Refresh Token을 Redis에 두고 재발급과 로그아웃을 서버에서 통제했으며, 일기와 그림 파일은 S3에 저장하고 DB에는 경로만 남겼다.',
    github: 'https://github.com/calmkeep22/2025-1-CSC4004-1-7-aco',
    tech: ['Spring Boot', 'KoBERT', 'Redis', 'AWS S3', 'MySQL'],
  },
]

export default function Projects() {
  return (
    <section className="section projects" id="projects" aria-labelledby="projects-title">
      <div className="container">
        <h2 className="section__title" id="projects-title">프로젝트</h2>

        <div className="project-list">
          {FEATURED.map((project) => (
            <ProjectCase key={project.id} project={project} />
          ))}
        </div>

        <h3 className="more__title">추가 프로젝트</h3>
        <ul className="more">
          {ADDITIONAL.map((project) => (
            <MoreProject key={project.id} project={project} />
          ))}
        </ul>
      </div>
    </section>
  )
}

function MetaLine({ items }) {
  return (
    <p className="meta-line">
      <span className="meta-line__row">
        {items.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </span>
    </p>
  )
}

function RepoLink({ href, title }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="link-github">
      <GithubIcon size={15} />
      <span>GitHub<span className="sr-only">: {title} 저장소</span></span>
    </a>
  )
}

function TechList({ items, title }) {
  return (
    <ul className="tech-list" aria-label={`${title} 사용 기술`}>
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  )
}

function ProjectCase({ project }) {
  const titleId = `${project.id}-title`
  return (
    <article className="case" id={project.id} aria-labelledby={titleId}>
      <header className="case__head">
        <div>
          <h3 className="case__title" id={titleId}>{project.title}</h3>
          <p className="case__subtitle">{project.subtitle}</p>
          <MetaLine items={project.meta} />
        </div>
        <RepoLink href={project.github} title={project.title} />
      </header>

      <p className="case__desc">{project.desc}</p>

      <Arch id={project.arch} />

      <div className="problems">
        {project.problems.map((p) => (
          <section className="problem" key={p.title}>
            <h4 className="problem__title">{p.title}</h4>
            <dl className="problem__rows">
              {p.rows.map((r) => (
                <div className={`problem__row${r.key ? ' problem__row--key' : ''}`} key={r.tag}>
                  <dt className="problem__tag">{r.tag}</dt>
                  <dd className="problem__body">
                    {r.items ? (
                      <ul className="problem__items">
                        {r.items.map((item) => <li key={item}>{item}</li>)}
                      </ul>
                    ) : r.text}
                  </dd>
                </div>
              ))}
            </dl>
            {p.links && (
              <ul className="problem__links">
                {p.links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} target="_blank" rel="noopener noreferrer">
                      {l.label}
                      <span className="sr-only">: {project.title}, 새 창에서 열림</span>
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                        <path d="M4 2.5h5.5V8M9.5 2.5 3 9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {project.metrics.length > 0 && (
        <dl className="metrics" style={{ '--cols': project.metrics.length }}>
          {project.metrics.map((m) => (
            <div className="metric" key={m.label}>
              <dt className="metric__label">{m.label}</dt>
              <dd className="metric__value">{m.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {project.metricsNote && <p className="metrics-note">{project.metricsNote}</p>}

      <TechList items={project.tech} title={project.title} />
    </article>
  )
}

function MoreProject({ project }) {
  const titleId = `${project.id}-title`
  return (
    <li className="more__item">
      <article id={project.id} aria-labelledby={titleId}>
        <h4 className="more__name" id={titleId}>{project.title}</h4>
        <p className="more__subtitle">{project.subtitle}</p>
        <MetaLine items={project.meta} />
        <p className="more__summary">{project.summary}</p>
        <TechList items={project.tech} title={project.title} />
        <RepoLink href={project.github} title={project.title} />
      </article>
    </li>
  )
}
