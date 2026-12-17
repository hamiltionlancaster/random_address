# 随机地址生成器 · Address Generator

一个部署在 **Cloudflare Workers** 上的随机地址生成工具。项目基于：[jiangnan1224/AddressGenerator](https://github.com/jiangnan1224/AddressGenerator) 进行二次开发，在原项目基础上调整了 UI 设计、地址筛选逻辑及姓名数据，并进行了相关优化。

通过 OpenStreetMap Nominatim 反向地理编码获取真实地图地址，并严格筛选包含门牌号、道路名称和城市名称的地址。
![项目效果预览](./效果预览.png)
## 特色

- 扩宽了随机生成姓名、性别和电话号码数量。
- 支持 24 个国家及地区。
- 基于 OpenStreetMap 获取真实地图地址。
- 严格要求门牌号 + 道路 + 城市同时存在。
- Google Maps 地图预览。
- 点击字段复制资料。
- 本地保存、备注和删除资料。
- 暖米白与橄榄绿 UI，适配移动端。

## 部署教程

1. 登录 Cloudflare Dashboard。
2. 进入 Workers & Pages。
3. 创建或打开 Worker。
4. 将本项目附件`worker.js`中完整 JavaScript 源码复制到编辑器。
5. 修改代码中的 Nominatim User-Agent 联系邮箱，邮箱自定义。（代码中查找`contact:`关键词即可）
6. 保存并部署。
7. 通过 Worker 域名访问。

## API

```http
GET /api?country=US
```

支持的国家代码包括：

`US` `UK` `FR` `DE` `CN` `TW` `HK` `JP` `IN` `AU` `BR` `CA` `RU` `ZA` `MX` `KR` `IT` `ES` `TR` `SA` `AR` `EG` `NG` `ID`

## 生成地址特点

每个地址必须同时满足：

- `house_number`：门牌号
- `road`：道路名称
- `city` / `town` / `village` / `municipality`：城市或市镇名称

缺少任何一项都会丢弃当前坐标并重新抽取，不使用 county、state 或 region 替代城市。

## 注意

- 姓名、性别和电话号码均为随机模拟数据，不代表真实个人。
- 地址来自 OpenStreetMap 地图数据，不代表真实住户。
- 公共 Nominatim 有严格的使用政策，部署者必须遵守请求频率和应用标识要求。
- 保存资料使用浏览器 localStorage，不会自动跨设备同步。
- 高并发使用建议自建 Nominatim 或使用具有明确配额的地理编码服务。

## 致谢

- [OpenStreetMap](https://www.openstreetmap.org/)
- [Nominatim](https://nominatim.org/)
- [Cloudflare Workers](https://workers.cloudflare.com/)
- [Google Maps](https://maps.google.com/)

## License

请根据项目实际采用的开源许可证补充 LICENSE 文件。
