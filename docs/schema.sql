-- =====================================================
-- 衣物管理系统 - Supabase 数据库完整结构
-- =====================================================
-- 生成时间: 2026-05-07
-- 版本: v1.4.0
-- =====================================================

-- =====================================================
-- 1. 核心业务表
-- =====================================================

-- 衣物表
CREATE TABLE IF NOT EXISTS clothes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  images JSONB DEFAULT '[]'::jsonb,
  category TEXT NOT NULL,
  brand TEXT DEFAULT '',
  "purchaseDate" TEXT DEFAULT '',
  "purchasePrice" NUMERIC DEFAULT 0,
  "purchaseChannel" TEXT DEFAULT '',
  "purchaseSource" TEXT DEFAULT '',
  color TEXT DEFAULT '',
  size TEXT DEFAULT '',
  materials JSONB DEFAULT '[]'::jsonb,
  seasons JSONB DEFAULT '[]'::jsonb,
  thickness TEXT DEFAULT '',
  "storageLocation" TEXT DEFAULT '',
  "washRequirement" TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  status TEXT DEFAULT 'active',
  "wearCount" INTEGER DEFAULT 0,
  "lastWornDate" TEXT DEFAULT '',
  "lastWashDate" TEXT DEFAULT '',
  "discardDate" TEXT DEFAULT '',
  "discardReason" TEXT DEFAULT '',
  "resalePrice" NUMERIC DEFAULT 0,
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL
);

-- 清洗批次表
CREATE TABLE IF NOT EXISTS "washBatches" (
  id TEXT PRIMARY KEY,
  "clothesIds" JSONB DEFAULT '[]'::jsonb,
  "washDate" TEXT NOT NULL,
  "washMethod" TEXT NOT NULL,
  "waterTemperature" TEXT DEFAULT '',
  "usedFabricSoftener" BOOLEAN DEFAULT false,
  dried BOOLEAN DEFAULT false,
  duration INTEGER DEFAULT 0,
  notes TEXT DEFAULT '',
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL
);

-- 字典表
CREATE TABLE IF NOT EXISTS dictionaries (
  id TEXT PRIMARY KEY,
  items JSONB DEFAULT '[]'::jsonb,
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL
);

-- 穿搭记录表
CREATE TABLE IF NOT EXISTS outfits (
  id TEXT PRIMARY KEY,
  "clothesIds" JSONB DEFAULT '[]'::jsonb,
  date TEXT NOT NULL,
  weather JSONB DEFAULT NULL,
  scene TEXT DEFAULT '',
  image TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL
);

-- 搭配套装表
CREATE TABLE IF NOT EXISTS "outfitSets" (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  "clothesIds" JSONB DEFAULT '[]'::jsonb,
  scene TEXT DEFAULT '',
  "seasonTags" JSONB DEFAULT '[]'::jsonb,
  "minTemp" NUMERIC,
  "maxTemp" NUMERIC,
  "createdAt" TEXT NOT NULL,
  "updatedAt" TEXT NOT NULL
);

-- =====================================================
-- 2. 行级安全策略 (RLS)
-- =====================================================

ALTER TABLE clothes ENABLE ROW LEVEL SECURITY;
ALTER TABLE "washBatches" ENABLE ROW LEVEL SECURITY;
ALTER TABLE dictionaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE outfits ENABLE ROW LEVEL SECURITY;
ALTER TABLE "outfitSets" ENABLE ROW LEVEL SECURITY;

CREATE POLICY IF NOT EXISTS "anon_all_clothes" ON clothes FOR ALL USING (true);
CREATE POLICY IF NOT EXISTS "anon_all_washBatches" ON "washBatches" FOR ALL USING (true);
CREATE POLICY IF NOT EXISTS "anon_all_dictionaries" ON dictionaries FOR ALL USING (true);
CREATE POLICY IF NOT EXISTS "anon_all_outfits" ON outfits FOR ALL USING (true);
CREATE POLICY IF NOT EXISTS "anon_all_outfitSets" ON "outfitSets" FOR ALL USING (true);

-- =====================================================
-- 3. Storage 策略 (衣物图片存储)
-- =====================================================
-- 先在 Supabase Dashboard -> Storage 中创建公开 Bucket:
--   Bucket Name: clothes-images
--   Public: 启用
--   File Size Limit: 5MB
--   Allowed MIME Types: image/jpeg, image/png, image/webp, image/gif

-- Storage 上传/删除策略
CREATE POLICY IF NOT EXISTS "anon_insert_clothes_images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'clothes-images');

CREATE POLICY IF NOT EXISTS "anon_delete_clothes_images"
ON storage.objects FOR DELETE
USING (bucket_id = 'clothes-images');

-- =====================================================
-- 4. 字典数据初始化 (可选)
-- =====================================================
-- INSERT INTO dictionaries (id, items, "createdAt", "updatedAt") VALUES
-- ('categories', '["上衣","裤子","裙子","外套","内衣","配饰","鞋","其他"]', NOW()::text, NOW()::text),
-- ('materials', '["棉","涤纶","羊毛","丝绸","麻","化纤","其他"]', NOW()::text, NOW()::text),
-- ('colors', '["黑","白","灰","红","橙","黄","绿","蓝","紫","粉","棕","米","其他"]', NOW()::text, NOW()::text),
-- ('seasons', '["春","夏","秋","冬"]', NOW()::text, NOW()::text),
-- ('thicknessOptions', '["薄","适中","厚","加厚"]', NOW()::text, NOW()::text),
-- ('washRequirements', '["水洗","干洗","手洗","不可水洗"]', NOW()::text, NOW()::text),
-- ('washMethods', '["机洗","手洗","干洗"]', NOW()::text, NOW()::text)
-- ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- 5. 常用查询示例
-- =====================================================
-- -- 查询所有衣物按创建时间倒序
-- SELECT * FROM clothes ORDER BY "createdAt" DESC;

-- -- 按品类统计衣物数量
-- SELECT category, COUNT(*) as count FROM clothes GROUP BY category;

-- -- 查询包含某衣物的清洗记录
-- SELECT * FROM "washBatches"
-- WHERE "clothesIds" ?| array['衣物UUID']
-- ORDER BY "washDate" DESC;
