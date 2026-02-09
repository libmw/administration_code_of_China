# 中国行政区划代码及其级别

本项目通过把[https://github.com/mumuy/data_location](https://github.com/mumuy/data_location)项目中的扁平化行政区划信息转换为省市区的层级接口，并提供生成mysql语句的工具。

## 项目简介

本项目将中国行政区划代码数据从简单的键值对格式（`area_code_list.json`）转换为包含层级关系的结构化 JSON 格式（`area_structured.json`），并可生成 MySQL 数据库导入脚本。

## 数据格式

### 输入格式 (area_code_list.json)

```json
{
  "110000": "北京市",
  "110100": "北京市",
  "110101": "东城区",
  "120000": "天津市"
}
```

### 输出格式 (area_structured.json)

```json
[
  {
    "code": "110000",
    "level": 1,
    "name": "北京市",
    "parentCode": ""
  },
  {
    "code": "110100",
    "level": 2,
    "name": "北京市",
    "parentCode": "110000"
  },
  {
    "code": "110101",
    "level": 3,
    "name": "东城区",
    "parentCode": "110100"
  }
]
```

## 层级说明

- **Level 1**: 省级（省、直辖市、自治区）- 代码以 `0000` 结尾
- **Level 2**: 地级（地级市、地区、自治州）- 代码以 `00` 结尾（但不是 `0000`）
- **Level 3**: 县级（区、县、县级市）

## 使用方法

### 1. 转换行政区划数据

```bash
node index.js
```

该命令会读取 `area_code_list.json` 文件，并生成 `area_structured.json` 结构化数据文件。

### 2. 生成 MySQL 导入脚本

```bash
node generate_mysql.js
```

该命令会读取转换后的数据，生成 `insert_areas.sql` 文件，可直接导入 MySQL 数据库。

## 数据库导入

生成 SQL 文件后，可通过以下方式导入 MySQL：

```bash
mysql -u username -p database_name < insert_areas.sql
```

或在 MySQL 客户端中执行：

```sql
source insert_areas.sql;
```

## 特殊处理

项目对重庆市的部分特殊区域（代码以 `5002` 开头）进行了特殊处理，确保层级关系正确。

## 依赖

- Node.js (无需额外依赖包)

## 许可证

ISC
