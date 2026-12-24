// Words a guide must not contain, each with the reason. This file is public with the rest of the
// site: never write the real name of a case-study customer or anything secret here.
export default [
  [/\b(higher|every|free|paid) plans?\b|plans? or above|免费套餐|所有套餐|以上套餐|套餐越高/i, 'says what a plan includes, which changes; describe the feature only'],
  [/\b(Free|Basic|Pro|Business|Enterprise) plan\b|(Free|Basic|Pro|Business|Enterprise) ?套餐/, 'names a plan'],
  [/邮件验证码|已连接的应用（OAuth）/, 'other words than on the screen: 邮箱验证码, 应用接入（OAuth）'],
  [/\b(lorem ipsum|TODO|TBD)\b|待补充/i, 'is not finished'],
]
