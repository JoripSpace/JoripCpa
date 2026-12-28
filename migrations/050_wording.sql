-- 원래 문구 그대로인 글과 안내만 다듬는다. 직접 고친 내용은 바꾸지 않는다.
UPDATE posts SET title='기본 상담' WHERE board='fees' AND slug='fees-5' AND title='첫 상담';
UPDATE boards SET description='맨 위 글의 제목은 회계법인 이름이며, 전화번호와 주소, 안내가 홈페이지 전체에 표시됩니다.' WHERE slug='info' AND description='첫 번째 글의 제목은 회계법인 이름이며, 전화번호와 주소, 안내가 홈페이지 전체에 표시됩니다.';
UPDATE boards SET description='앞의 4개 글이 메인 화면의 숫자 모양(재무제표, 저울, 성장 그래프, 열두 달)에 차례로 연결됩니다.' WHERE slug='services' AND description='앞의 4개 글이 첫 화면의 숫자 모양(재무제표, 저울, 성장 그래프, 열두 달)에 차례로 연결됩니다.';
