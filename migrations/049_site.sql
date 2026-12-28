CREATE INDEX idx_public_posts_order ON posts(board,display_order,id) WHERE deleted_at IS NULL AND approval_status='approved' AND visibility='public';
CREATE INDEX idx_consultation_recent ON form_submissions(form_id,created_at DESC,id,status);
UPDATE site_settings SET setting_value='["dashboard","users","posts","media","settings","modules","audit","forms"]' WHERE setting_key='enabled_modules';
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('info','기본 정보','첫 번째 글의 제목은 회계법인 이름이며, 전화번호와 주소, 안내가 홈페이지 전체에 표시됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('info-phone','info','phone','전화번호','text',1,'[]','','02-000-0000',0,unixepoch()*1000,unixepoch()*1000),
 ('info-address','info','address','주소','text',1,'[]','','',1,unixepoch()*1000,unixepoch()*1000),
 ('info-hours','info','hours','상담 시간 안내','text',0,'[]','','',2,unixepoch()*1000,unixepoch()*1000),
 ('info-notice','info','notice','오시는 길 안내','textarea',0,'[]','한 줄에 하나씩 적습니다.','',3,unixepoch()*1000,unixepoch()*1000),
 ('info-business','info','business','사업자 정보','text',0,'[]','','사업자등록번호 000-00-00000',4,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('info','info-1','조립회계법인','','<p>조립회계법인</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('info-1','info-phone','02-000-0000'),
 ('info-1','info-address','서울특별시 영등포구 조립대로 40, 11층'),
 ('info-1','info-hours','평일 오전 9시부터 오후 6시까지'),
 ('info-1','info-notice','지하철역 3번 출구에서 걸어서 4분입니다
지하 주차장을 두 시간까지 무료로 쓰실 수 있습니다'),
 ('info-1','info-business','사업자등록번호 000-00-00000'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='info' AND p.slug=v.slug;
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('services','업무','앞의 4개 글이 첫 화면의 숫자 모양(재무제표, 저울, 성장 그래프, 열두 달)에 차례로 연결됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('services-heading','services','heading','눌렀을 때 제목','text',1,'[]','','',0,unixepoch()*1000,unixepoch()*1000),
 ('services-who','services','who','이런 회사에','text',0,'[]','','',1,unixepoch()*1000,unixepoch()*1000),
 ('services-period','services','period','걸리는 기간','text',0,'[]','','',2,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('services','services-1','회계감사','장부와 증빙을 맞춰 보고, 틀린 숫자는 까닭까지 찾아 설명합니다. 감사보고서는 주주총회 전에 전해 드립니다.','<p>장부와 증빙을 맞춰 보고, 틀린 숫자는 까닭까지 찾아 설명합니다. 감사보고서는 주주총회 전에 전해 드립니다.</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('services','services-2','세무 신고','낼 세금과 받을 수 있는 공제를 양쪽에 올려 두고 비교합니다. 신고 전에 예상 세액을 먼저 알려 드립니다.','<p>낼 세금과 받을 수 있는 공제를 양쪽에 올려 두고 비교합니다. 신고 전에 예상 세액을 먼저 알려 드립니다.</p>',1,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('services','services-3','기업가치 평가','지난 실적과 앞으로의 계획으로 회사의 값을 계산합니다. 투자자가 묻는 질문에 답할 근거까지 준비합니다.','<p>지난 실적과 앞으로의 계획으로 회사의 값을 계산합니다. 투자자가 묻는 질문에 답할 근거까지 준비합니다.</p>',2,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('services','services-4','기장과 결산','영수증과 통장 내역을 달마다 정리합니다. 다음 달 10일이면 지난달 손익을 한 장으로 받아 보십니다.','<p>영수증과 통장 내역을 달마다 정리합니다. 다음 달 10일이면 지난달 손익을 한 장으로 받아 보십니다.</p>',3,'published',1,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('services-1','services-heading','숫자 하나까지 맞춰 봅니다'),
 ('services-1','services-who','외부감사 대상 회사, 투자사가 감사를 요청한 회사'),
 ('services-1','services-period','3~8주'),
 ('services-2','services-heading','낼 것과 덜 것을 함께 봅니다'),
 ('services-2','services-who','법인세와 부가가치세 신고가 필요한 회사'),
 ('services-2','services-period','2~4주'),
 ('services-3','services-heading','회사의 값을 근거로 보여 줍니다'),
 ('services-3','services-who','투자 유치, 주식 양도, 합병을 앞둔 회사'),
 ('services-3','services-period','3~6주'),
 ('services-4','services-heading','달마다 한 장으로 받습니다'),
 ('services-4','services-who','회계 담당자가 없거나 한 명인 회사'),
 ('services-4','services-period','매달'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='services' AND p.slug=v.slug;
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('calendar','한 해 일정','달마다 글 하나를 사용합니다. 제목은 할 일, 달에는 1부터 12까지 숫자를 적습니다. 이번 달이 크게 표시됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('calendar-month','calendar','month','달','number',1,'[]','','3',0,unixepoch()*1000,unixepoch()*1000),
 ('calendar-due','calendar','due','날짜','text',0,'[]','','31일까지',1,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('calendar','calendar-1','부가가치세 확정 신고','지난해 하반기 매출과 매입을 신고합니다.','<p>지난해 하반기 매출과 매입을 신고합니다.</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('calendar','calendar-2','감사인 선임','사업연도가 시작되고 45일 안에 정합니다.','<p>사업연도가 시작되고 45일 안에 정합니다.</p>',1,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('calendar','calendar-3','법인세 신고','12월에 결산하는 회사가 신고합니다.','<p>12월에 결산하는 회사가 신고합니다.</p>',2,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('calendar','calendar-4','부가가치세 예정 신고','1월부터 3월까지의 거래를 신고합니다.','<p>1월부터 3월까지의 거래를 신고합니다.</p>',3,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('calendar','calendar-5','종합소득세 신고','개인사업자와 대표자의 소득을 신고합니다.','<p>개인사업자와 대표자의 소득을 신고합니다.</p>',4,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('calendar','calendar-6','반기 결산','상반기 손익을 보고 하반기 계획을 고칩니다.','<p>상반기 손익을 보고 하반기 계획을 고칩니다.</p>',5,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('calendar','calendar-7','부가가치세 확정 신고','상반기 매출과 매입을 신고합니다.','<p>상반기 매출과 매입을 신고합니다.</p>',6,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('calendar','calendar-8','법인세 중간예납','한 해 세금의 절반쯤을 미리 냅니다.','<p>한 해 세금의 절반쯤을 미리 냅니다.</p>',7,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('calendar','calendar-9','중간 감사','거래가 기록되는 과정을 미리 점검합니다.','<p>거래가 기록되는 과정을 미리 점검합니다.</p>',8,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('calendar','calendar-10','부가가치세 예정 신고','7월부터 9월까지의 거래를 신고합니다.','<p>7월부터 9월까지의 거래를 신고합니다.</p>',9,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('calendar','calendar-11','결산 준비','받지 못한 돈과 쓰지 않는 자산을 정리합니다.','<p>받지 못한 돈과 쓰지 않는 자산을 정리합니다.</p>',10,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('calendar','calendar-12','재고 조사','창고에서 재고를 함께 세고 장부와 맞춥니다.','<p>창고에서 재고를 함께 세고 장부와 맞춥니다.</p>',11,'published',1,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('calendar-1','calendar-month','1'),
 ('calendar-1','calendar-due','25일까지'),
 ('calendar-2','calendar-month','2'),
 ('calendar-2','calendar-due','14일까지'),
 ('calendar-3','calendar-month','3'),
 ('calendar-3','calendar-due','31일까지'),
 ('calendar-4','calendar-month','4'),
 ('calendar-4','calendar-due','25일까지'),
 ('calendar-5','calendar-month','5'),
 ('calendar-5','calendar-due','31일까지'),
 ('calendar-6','calendar-month','6'),
 ('calendar-6','calendar-due','30일'),
 ('calendar-7','calendar-month','7'),
 ('calendar-7','calendar-due','25일까지'),
 ('calendar-8','calendar-month','8'),
 ('calendar-8','calendar-due','31일까지'),
 ('calendar-9','calendar-month','9'),
 ('calendar-9','calendar-due','한 달 동안'),
 ('calendar-10','calendar-month','10'),
 ('calendar-10','calendar-due','25일까지'),
 ('calendar-11','calendar-month','11'),
 ('calendar-11','calendar-due','30일'),
 ('calendar-12','calendar-month','12'),
 ('calendar-12','calendar-due','31일'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='calendar' AND p.slug=v.slug;
INSERT INTO boards(slug,name,description,default_sort,categories_enabled,created_at,updated_at) VALUES('fees','보수','제목은 업무 이름, 요약은 조건, 금액은 오른쪽에 표시됩니다.','display_asc',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,required,options_json,description,placeholder,sort_order,created_at,updated_at) VALUES
 ('fees-price','fees','price','금액','text',1,'[]','','200,000원부터',0,unixepoch()*1000,unixepoch()*1000);
INSERT INTO posts(board,slug,title,excerpt,body,display_order,status,published,created_at,updated_at) VALUES
 ('fees','fees-1','기장 대행','월 거래 100건까지','<p>월 거래 100건까지</p>',0,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('fees','fees-2','법인세 신고','매출 10억 원까지','<p>매출 10억 원까지</p>',1,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('fees','fees-3','외부감사','자산 규모와 사업장 수에 따라 달라짐','<p>자산 규모와 사업장 수에 따라 달라짐</p>',2,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('fees','fees-4','기업가치 평가','비상장 주식 한 종류 기준','<p>비상장 주식 한 종류 기준</p>',3,'published',1,unixepoch()*1000,unixepoch()*1000),
 ('fees','fees-5','첫 상담','60분, 최근 재무제표를 가져오시면 함께 봅니다','<p>60분, 최근 재무제표를 가져오시면 함께 봅니다</p>',4,'published',1,unixepoch()*1000,unixepoch()*1000);
WITH v(slug,field_id,value_text) AS (VALUES
 ('fees-1','fees-price','월 150,000원부터'),
 ('fees-2','fees-price','700,000원부터'),
 ('fees-3','fees-price','15,000,000원부터'),
 ('fees-4','fees-price','5,000,000원부터'),
 ('fees-5','fees-price','무료'))
INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) SELECT p.id,v.field_id,v.value_text,unixepoch()*1000 FROM v JOIN posts p ON p.board='fees' AND p.slug=v.slug;
INSERT INTO forms(id,slug,title,description,kind,fields_json,consent_text,enabled,created_at,updated_at) VALUES('consultation','consultation','상담 신청','보내 주시면 담당 회계사가 영업일 하루 안에 전화드립니다.','consultation','[{"key":"service","label":"필요한 업무","type":"select","required":true,"options":["회계감사","세무 신고","기업가치 평가","기장과 결산","아직 모르겠어요"]},{"key":"size","label":"지난해 매출","type":"select","required":true,"options":["10억 원 아래","10억~100억 원","100억~500억 원","500억 원 이상"]},{"key":"company","label":"회사 이름","type":"text","required":true},{"key":"name","label":"이름","type":"text","required":true},{"key":"phone","label":"전화번호","type":"tel","required":true},{"key":"message","label":"궁금한 점","type":"textarea","required":false}]','회사 이름과 연락처, 문의 내용을 상담 안내에 사용하는 데 동의합니다.',1,unixepoch()*1000,unixepoch()*1000);
