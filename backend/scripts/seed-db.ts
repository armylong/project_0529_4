import { Pool } from 'pg';
import { config } from '../src/types/config';
import { generateAssigneeNo } from '../src/utils/generators';

const SEED_DATA = {
  fieldAssets: [
    {
      assetKey: 'AST-ORDERS-ORDER_ID',
      tableDisplayName: '订单明细表',
      columnDisplayName: '订单编号',
      sourceSystem: '订单管理系统',
      dataType: 'VARCHAR(32)',
      usageScore: 98.5,
      ddlComment: '订单唯一标识符',
    },
    {
      assetKey: 'AST-ORDERS-USER_ID',
      tableDisplayName: '订单明细表',
      columnDisplayName: '用户ID',
      sourceSystem: '订单管理系统',
      dataType: 'BIGINT',
      usageScore: 95.2,
      ddlComment: '下单用户标识',
    },
    {
      assetKey: 'AST-ORDERS-ORDER_AMOUNT',
      tableDisplayName: '订单明细表',
      columnDisplayName: '订单金额',
      sourceSystem: '订单管理系统',
      dataType: 'DECIMAL(12,2)',
      usageScore: 92.8,
      ddlComment: '订单总金额',
    },
    {
      assetKey: 'AST-USERS-USER_ID',
      tableDisplayName: '用户信息表',
      columnDisplayName: '用户ID',
      sourceSystem: '用户中心',
      dataType: 'BIGINT',
      usageScore: 99.1,
      ddlComment: '用户唯一标识',
    },
    {
      assetKey: 'AST-USERS-USER_NAME',
      tableDisplayName: '用户信息表',
      columnDisplayName: '用户姓名',
      sourceSystem: '用户中心',
      dataType: 'VARCHAR(50)',
      usageScore: 88.3,
      ddlComment: '用户真实姓名',
    },
    {
      assetKey: 'AST-USERS-MOBILE_NO',
      tableDisplayName: '用户信息表',
      columnDisplayName: '手机号码',
      sourceSystem: '用户中心',
      dataType: 'VARCHAR(20)',
      usageScore: 91.7,
      ddlComment: '用户手机号',
    },
    {
      assetKey: 'AST-PRODUCTS-PRODUCT_ID',
      tableDisplayName: '商品信息表',
      columnDisplayName: '商品ID',
      sourceSystem: '商品中心',
      dataType: 'BIGINT',
      usageScore: 96.4,
      ddlComment: '商品唯一标识',
    },
    {
      assetKey: 'AST-PRODUCTS-PRODUCT_NAME',
      tableDisplayName: '商品信息表',
      columnDisplayName: '商品名称',
      sourceSystem: '商品中心',
      dataType: 'VARCHAR(200)',
      usageScore: 94.2,
      ddlComment: '商品标题名称',
    },
    {
      assetKey: 'AST-PRODUCTS-CATEGORY_CODE',
      tableDisplayName: '商品信息表',
      columnDisplayName: '类目编码',
      sourceSystem: '商品中心',
      dataType: 'VARCHAR(20)',
      usageScore: 85.6,
      ddlComment: '商品所属类目',
    },
    {
      assetKey: 'AST-PAYMENTS-PAYMENT_NO',
      tableDisplayName: '支付流水表',
      columnDisplayName: '支付流水号',
      sourceSystem: '支付系统',
      dataType: 'VARCHAR(64)',
      usageScore: 97.8,
      ddlComment: '支付唯一流水号',
    },
    {
      assetKey: 'AST-PAYMENTS-PAY_METHOD',
      tableDisplayName: '支付流水表',
      columnDisplayName: '支付方式',
      sourceSystem: '支付系统',
      dataType: 'VARCHAR(20)',
      usageScore: 89.4,
      ddlComment: '支付渠道类型',
    },
    {
      assetKey: 'AST-PAYMENTS-PAY_STATUS',
      tableDisplayName: '支付流水表',
      columnDisplayName: '支付状态',
      sourceSystem: '支付系统',
      dataType: 'TINYINT',
      usageScore: 93.1,
      ddlComment: '支付处理状态',
    },
    {
      assetKey: 'AST-INVENTORY-STOCK_QTY',
      tableDisplayName: '库存明细表',
      columnDisplayName: '库存数量',
      sourceSystem: '库存系统',
      dataType: 'INT',
      usageScore: 87.9,
      ddlComment: '商品库存数量',
    },
    {
      assetKey: 'AST-INVENTORY-WAREHOUSE_CODE',
      tableDisplayName: '库存明细表',
      columnDisplayName: '仓库编码',
      sourceSystem: '库存系统',
      dataType: 'VARCHAR(20)',
      usageScore: 82.3,
      ddlComment: '仓库位置编码',
    },
    {
      assetKey: 'AST-INVENTORY-SKU_CODE',
      tableDisplayName: '库存明细表',
      columnDisplayName: 'SKU编码',
      sourceSystem: '库存系统',
      dataType: 'VARCHAR(50)',
      usageScore: 90.5,
      ddlComment: '商品SKU编码',
    },
    {
      assetKey: 'AST-LOGISTICS-TRACKING_NO',
      tableDisplayName: '物流信息表',
      columnDisplayName: '物流单号',
      sourceSystem: '物流系统',
      dataType: 'VARCHAR(50)',
      usageScore: 86.7,
      ddlComment: '快递单号',
    },
    {
      assetKey: 'AST-LOGISTICS-CARRIER_CODE',
      tableDisplayName: '物流信息表',
      columnDisplayName: '承运商编码',
      sourceSystem: '物流系统',
      dataType: 'VARCHAR(20)',
      usageScore: 78.2,
      ddlComment: '快递公司编码',
    },
    {
      assetKey: 'AST-LOGISTICS-DELIVERY_STATUS',
      tableDisplayName: '物流信息表',
      columnDisplayName: '配送状态',
      sourceSystem: '物流系统',
      dataType: 'TINYINT',
      usageScore: 84.9,
      ddlComment: '物流配送状态',
    },
    {
      assetKey: 'AST-COUPONS-COUPON_ID',
      tableDisplayName: '优惠券表',
      columnDisplayName: '优惠券ID',
      sourceSystem: '营销系统',
      dataType: 'BIGINT',
      usageScore: 81.5,
      ddlComment: '优惠券唯一标识',
    },
    {
      assetKey: 'AST-COUPONS-DISCOUNT_RATE',
      tableDisplayName: '优惠券表',
      columnDisplayName: '折扣率',
      sourceSystem: '营销系统',
      dataType: 'DECIMAL(5,2)',
      usageScore: 76.8,
      ddlComment: '优惠折扣比例',
    },
    {
      assetKey: 'AST-COUPONS-VALID_DAYS',
      tableDisplayName: '优惠券表',
      columnDisplayName: '有效天数',
      sourceSystem: '营销系统',
      dataType: 'INT',
      usageScore: 73.2,
      ddlComment: '优惠券有效天数',
    },
    {
      assetKey: 'AST-ANALYTICS-PV_COUNT',
      tableDisplayName: '访问统计表',
      columnDisplayName: '页面浏览量',
      sourceSystem: '数据分析平台',
      dataType: 'BIGINT',
      usageScore: 92.3,
      ddlComment: '页面访问次数',
    },
    {
      assetKey: 'AST-ANALYTICS-UV_COUNT',
      tableDisplayName: '访问统计表',
      columnDisplayName: '独立访客数',
      sourceSystem: '数据分析平台',
      dataType: 'BIGINT',
      usageScore: 90.1,
      ddlComment: '独立用户访问数',
    },
    {
      assetKey: 'AST-ANALYTICS-CONVERSION_RATE',
      tableDisplayName: '访问统计表',
      columnDisplayName: '转化率',
      sourceSystem: '数据分析平台',
      dataType: 'DECIMAL(5,4)',
      usageScore: 88.6,
      ddlComment: '订单转化率',
    },
    {
      assetKey: 'AST-RISK-RISK_SCORE',
      tableDisplayName: '风控评分表',
      columnDisplayName: '风险评分',
      sourceSystem: '风控系统',
      dataType: 'DECIMAL(5,2)',
      usageScore: 85.4,
      ddlComment: '用户风险评分',
    },
    {
      assetKey: 'AST-RISK-RISK_LEVEL',
      tableDisplayName: '风控评分表',
      columnDisplayName: '风险等级',
      sourceSystem: '风控系统',
      dataType: 'VARCHAR(10)',
      usageScore: 83.7,
      ddlComment: '风险等级标识',
    },
    {
      assetKey: 'AST-RISK-REVIEW_STATUS',
      tableDisplayName: '风控评分表',
      columnDisplayName: '审核状态',
      sourceSystem: '风控系统',
      dataType: 'VARCHAR(20)',
      usageScore: 79.5,
      ddlComment: '人工审核状态',
    },
    {
      assetKey: 'AST-FINANCE-REVENUE_AMT',
      tableDisplayName: '财务报表',
      columnDisplayName: '营收金额',
      sourceSystem: '财务系统',
      dataType: 'DECIMAL(15,2)',
      usageScore: 95.8,
      ddlComment: '财务收入金额',
    },
    {
      assetKey: 'AST-FINANCE-COST_AMT',
      tableDisplayName: '财务报表',
      columnDisplayName: '成本金额',
      sourceSystem: '财务系统',
      dataType: 'DECIMAL(15,2)',
      usageScore: 93.6,
      ddlComment: '财务成本金额',
    },
    {
      assetKey: 'AST-FINANCE-PROFIT_RATE',
      tableDisplayName: '财务报表',
      columnDisplayName: '利润率',
      sourceSystem: '财务系统',
      dataType: 'DECIMAL(5,4)',
      usageScore: 91.2,
      ddlComment: '利润率指标',
    },
  ],
  meaningVersions: [
    {
      assetKey: 'AST-ORDERS-ORDER_ID',
      versionNo: 1,
      meaningText: '订单唯一标识符，用于标识每一笔订单。格式为时间戳+随机数，全局唯一。',
      businessFormula: 'CONCAT(DATE_FORMAT(NOW(), "%Y%m%d%H%i%s"), LPAD(FLOOR(RAND() * 10000), 4, "0"))',
      exampleSentence: '订单编号 ORD202403151234560001 标识了用户张三在 2024年3月15日12点34分56秒创建的订单。',
      editedBy: '数据产品经理-李明',
    },
    {
      assetKey: 'AST-USERS-USER_ID',
      versionNo: 1,
      meaningText: '用户唯一标识，系统自动生成的大整数ID，用于关联用户的所有业务数据。',
      businessFormula: 'NEXTVAL(user_id_seq)',
      exampleSentence: '用户ID 10000123456 标识了注册用户张三的账户。',
      editedBy: '数据产品经理-王芳',
    },
    {
      assetKey: 'AST-PRODUCTS-PRODUCT_ID',
      versionNo: 1,
      meaningText: '商品唯一标识，由商品中心统一分配，用于商品全生命周期管理。',
      businessFormula: 'SNOWFLAKE_ID()',
      exampleSentence: '商品ID 20000123456 标识了一款iPhone 15 Pro Max商品。',
      editedBy: '数据产品经理-赵强',
    },
    {
      assetKey: 'AST-PAYMENTS-PAYMENT_NO',
      versionNo: 1,
      meaningText: '支付流水号，用于追踪每一笔支付交易，支持跨系统对账。',
      businessFormula: 'CONCAT("PAY", REPLACE(UUID(), "-", ""))',
      exampleSentence: '支付流水号 PAYa1b2c3d4e5f6g7h8 标识了一笔微信支付交易。',
      editedBy: '数据产品经理-孙丽',
    },
    {
      assetKey: 'AST-ORDERS-ORDER_ID',
      versionNo: 2,
      meaningText: '订单唯一标识符，用于标识每一笔订单。由订单中心统一生成，格式为ORD+日期+序列号。',
      businessFormula: 'CONCAT("ORD", DATE_FORMAT(NOW(), "%Y%m%d"), LPAD(NEXTVAL(order_seq), 8, "0"))',
      exampleSentence: '订单编号 ORD2024031500000001 标识了用户张三在 2024年3月15日创建的第一笔订单。',
      editedBy: '数据产品经理-李明',
    },
  ],
  confirmationTasks: [
    {
      assetKey: 'AST-ORDERS-ORDER_ID',
      ownerTeam: '订单业务组',
      assigneeNo: 'EMP-0001',
      status: 'confirmed',
      requestedAt: new Date('2024-03-10T09:00:00Z'),
      confirmedAt: new Date('2024-03-10T14:30:00Z'),
      confirmComment: '释义准确，符合业务规范。',
    },
    {
      assetKey: 'AST-USERS-USER_ID',
      ownerTeam: '用户中心组',
      assigneeNo: 'EMP-0002',
      status: 'pending',
      requestedAt: new Date('2024-03-11T10:00:00Z'),
      confirmedAt: null,
      confirmComment: null,
    },
    {
      assetKey: 'AST-PRODUCTS-PRODUCT_ID',
      ownerTeam: '商品中心组',
      assigneeNo: 'EMP-0003',
      status: 'returned',
      requestedAt: new Date('2024-03-09T11:00:00Z'),
      confirmedAt: new Date('2024-03-09T16:00:00Z'),
      confirmComment: '需要补充商品ID的生成规则说明。',
    },
    {
      assetKey: 'AST-PAYMENTS-PAYMENT_NO',
      ownerTeam: '支付系统组',
      assigneeNo: 'EMP-0004',
      status: 'rejected',
      requestedAt: new Date('2024-03-08T08:00:00Z'),
      confirmedAt: new Date('2024-03-08T12:00:00Z'),
      confirmComment: '支付流水号生成规则不符合最新规范，请重新编辑。',
    },
  ],
  conflictMerges: [
    {
      assetKey: 'AST-ORDERS-ORDER_ID',
      candidateMeaningId: 'CMID-CONFLICT-001',
      conflictReason: '同一字段存在两个不同版本的释义，版本1和版本2的生成规则描述不一致。',
      mergeChoice: 'manual_merge',
      finalText: '订单唯一标识符，由订单中心统一生成。格式为ORD+日期(YYYYMMDD)+8位序列号，全局唯一，支持分布式环境。',
      createdAt: new Date('2024-03-10T15:00:00Z'),
      resolvedAt: new Date('2024-03-10T16:30:00Z'),
    },
    {
      assetKey: 'AST-INVENTORY-STOCK_QTY',
      candidateMeaningId: 'CMID-CONFLICT-002',
      conflictReason: '库存数量计算方式存在歧义：是否包含预占库存。',
      mergeChoice: null,
      finalText: null,
      createdAt: new Date('2024-03-12T10:00:00Z'),
      resolvedAt: null,
    },
  ],
  publishRecords: [
    {
      publishNo: 'PUB-20240310-ABC123',
      includedAssetKeys: ['AST-ORDERS-ORDER_ID'],
      releaseNote: '首批字段资产发布，包含订单核心字段。',
      publishedBy: '数据产品经理-李明',
      publishedAt: new Date('2024-03-10T17:00:00Z'),
      rollbackFromNo: null,
    },
  ],
};

async function seedDatabase() {
  const pool = new Pool({
    host: config.database.host,
    port: config.database.port,
    user: config.database.user,
    password: config.database.password,
    database: config.database.database,
  });

  try {
    console.log('Seeding database with initial data...');

    // Insert field assets
    console.log('Inserting field assets...');
    for (const asset of SEED_DATA.fieldAssets) {
      await pool.query(
        `INSERT INTO field_assets (asset_key, table_display_name, column_display_name, source_system, data_type, usage_score, ddl_comment)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (asset_key) DO NOTHING`,
        [
          asset.assetKey,
          asset.tableDisplayName,
          asset.columnDisplayName,
          asset.sourceSystem,
          asset.dataType,
          asset.usageScore,
          asset.ddlComment,
        ]
      );
    }

    // Insert meaning versions
    console.log('Inserting meaning versions...');
    for (const meaning of SEED_DATA.meaningVersions) {
      await pool.query(
        `INSERT INTO meaning_versions (asset_key, version_no, meaning_text, business_formula, example_sentence, edited_by, edited_at)
         VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
        [
          meaning.assetKey,
          meaning.versionNo,
          meaning.meaningText,
          meaning.businessFormula,
          meaning.exampleSentence,
          meaning.editedBy,
        ]
      );
    }

    // Insert confirmation tasks
    console.log('Inserting confirmation tasks...');
    for (const task of SEED_DATA.confirmationTasks) {
      await pool.query(
        `INSERT INTO confirmation_tasks (asset_key, owner_team, assignee_no, requested_at, confirmed_at, confirm_comment, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          task.assetKey,
          task.ownerTeam,
          task.assigneeNo,
          task.requestedAt,
          task.confirmedAt,
          task.confirmComment,
          task.status,
        ]
      );
    }

    // Insert conflict merges
    console.log('Inserting conflict merges...');
    for (const conflict of SEED_DATA.conflictMerges) {
      await pool.query(
        `INSERT INTO conflict_merges (asset_key, candidate_meaning_id, conflict_reason, merge_choice, final_text, created_at, resolved_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          conflict.assetKey,
          conflict.candidateMeaningId,
          conflict.conflictReason,
          conflict.mergeChoice,
          conflict.finalText,
          conflict.createdAt,
          conflict.resolvedAt,
        ]
      );
    }

    // Insert publish records
    console.log('Inserting publish records...');
    for (const record of SEED_DATA.publishRecords) {
      await pool.query(
        `INSERT INTO publish_records (publish_no, included_asset_keys, release_note, published_by, published_at, rollback_from_no)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          record.publishNo,
          record.includedAssetKeys,
          record.releaseNote,
          record.publishedBy,
          record.publishedAt,
          record.rollbackFromNo,
        ]
      );

      // Insert asset publish status
      for (const assetKey of record.includedAssetKeys) {
        await pool.query(
          `INSERT INTO asset_publish_status (asset_key, publish_no, published_at)
           VALUES ($1, $2, $3)`,
          [assetKey, record.publishNo, record.publishedAt]
        );
      }
    }

    console.log('Database seeded successfully!');
    console.log(`  - ${SEED_DATA.fieldAssets.length} field assets`);
    console.log(`  - ${SEED_DATA.meaningVersions.length} meaning versions`);
    console.log(`  - ${SEED_DATA.confirmationTasks.length} confirmation tasks`);
    console.log(`  - ${SEED_DATA.conflictMerges.length} conflict merges`);
    console.log(`  - ${SEED_DATA.publishRecords.length} publish records`);
  } catch (error) {
    console.error('Failed to seed database:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seedDatabase();
