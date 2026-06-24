-- memos 테이블 생성 (Memo 인터페이스 그대로 매핑)
CREATE TABLE public.memos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  category text NOT NULL,
  tags text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 조회 성능을 위한 인덱스
CREATE INDEX idx_memos_updated_at ON public.memos (updated_at DESC);
CREATE INDEX idx_memos_category ON public.memos (category);

-- updated_at 자동 갱신 트리거 함수
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER memos_updated_at
  BEFORE UPDATE ON public.memos
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- RLS 활성화 (서버 측 service_role 키로만 접근)
ALTER TABLE public.memos ENABLE ROW LEVEL SECURITY;
