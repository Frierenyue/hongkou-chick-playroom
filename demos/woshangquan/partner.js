(function(root){
  'use strict';
  const patterns=[
    {first:38,change:12.4,origins:[34,29,25,12]},
    {first:46,change:18.2,origins:[27,25,34,14]},
    {first:24,change:-6.8,origins:[48,26,18,8]},
    {first:51,change:21.6,origins:[22,28,35,15]},
    {first:31,change:4.7,origins:[36,31,24,9]},
    {first:42,change:9.3,origins:[30,26,28,16]}
  ];
  const windows=['07:00–09:00','09:00–11:00','11:00–14:00','14:00–17:00','17:00–20:00','20:00–23:00'];
  function signals(s,index){
    const p=patterns[index]||patterns[0];
    const business=[1,2,3,4];
    const peak=business.reduce((a,b)=>s.traffic[a]>=s.traffic[b]?a:b);
    const quiet=business.reduce((a,b)=>s.traffic[a]<=s.traffic[b]?a:b);
    return {...p,origins:[...p.origins],daily:s.day,previousDaily:Math.round(s.day/(1+p.change/100)),peak:windows[peak],peakShare:s.traffic[peak],quiet:windows[quiet],quietShare:s.traffic[quiet],period:'2026.10.12–10.18',previousPeriod:'2026.10.05–10.11'};
  }
  function recommendation(f,g){
    if(f.unicom===false)return {
      action:['先核对同行与门店订单，再选一个小范围试验','Check competitors and your orders before choosing a small test'],
      why:['人口与同行只能说明商圈基础。缺少到访时段、来源地和新访客变化，暂不指定促销时间或人群。','Population and competitors describe the area. Without timing, origin and first-visit signals, do not assume a target audience or time.'],
      insight:['先提出假设，再用店内记录验证','Form a hypothesis and validate it with store records']
    };
    const food=f.category==='餐饮饮品',coffee=/咖啡|奶茶|烘焙|甜品/.test(f.industry),appointment=!food&&f.category!=='本地零售';
    let action;
    if(f.stage==='正在筹备')action=[`在 ${g.peak} 与 ${g.quiet} 各做一次门前观察`,`Observe the entrance during ${g.peak} and ${g.quiet}`];
    else if(f.goal==='填补闲时')action=[`在 ${g.quiet} 试两天${appointment?'限量预约':coffee?'下午茶组合':'闲时组合'}，只补这个空档`,`Test a quiet-window ${appointment?'appointment offer':'bundle'} during ${g.quiet} for two days`];
    else if(f.goal==='让老客多来'||g.change<0)action=[`在 ${g.peak} 前，向已同意接收消息的老客做一次${appointment?'预约回访':'回访邀请'}`,`Before ${g.peak}, invite opted-in regulars to ${appointment?'book again':'return'}`];
    else if(f.goal==='提升客单价')action=[`在 ${g.peak} 试两天主项＋互补项组合，比较毛利`,`Test a complementary bundle during ${g.peak} for two days and compare margin`];
    else if(g.first>=40)action=[`在 ${g.peak} 试两天${coffee?'双杯尝鲜组合':appointment?'首次咨询预约':food?'招牌尝鲜套餐':'门口精选组合'}`,`Test a first-visit ${appointment?'consultation offer':'signature bundle'} during ${g.peak} for two days`];
    else action=[`在 ${g.peak} 试两天${food?'邻里便捷自取':appointment?'熟客优先预约':'顺路即买组合'}`,`Test ${appointment?'priority bookings':'an easy pickup offer'} during ${g.peak} for two days`];
    const sign=g.change>0?'+':'';
    return {action,
      why:[`到访集中在 ${g.peak}（占 ${g.peakShare}%）；${g.origins[0]+g.origins[1]}% 来自本区，区域首次到访占 ${g.first}%，日均到访较上周 ${sign}${g.change}%。因此先固定一个时段、一个动作，用门店订单验证。`,`${g.peakShare}% of visits occur at ${g.peak}; ${g.origins[0]+g.origins[1]}% originate in the district, ${g.first}% are first visits to the area, and daily visits changed ${sign}${g.change}% week on week. Test one time window and validate with store orders.`],
      insight:[g.change<0?'人流回落，先把已同意沟通的老客服务好':g.first>=40?'区域新访客较多，先让第一次路过的人看懂门店':'本区客群占比较高，把顺路消费接住',g.change<0?'Traffic is falling: serve opted-in regulars first':g.first>=40?'Help first-time area visitors understand your offer':'Make it easy for nearby customers to stop in']};
  }
  function makeMerchants(examples){
    const suffix=['家常菜','咖啡店','面馆','烘焙店','便利店'];
    const areas=['徐家汇','田林','漕河泾','龙华','斜土路','康健'];
    return Array.from({length:100},(_,i)=>{
      const inactive=i%7===0,renewal=i%4===0;
      const growth=i===0?signals(examples[0],0).change:i%5===0?18+i%12:i%3===0?-8.2:6.4;
      return {id:'pilot-'+String(i+1).padStart(3,'0'),name:i===0?'阿陈家常菜':`${areas[i%areas.length]}·邻里${suffix[i%5]} ${String(i+1).padStart(2,'0')}`,city:'上海徐汇',cityEn:'Xuhui, Shanghai',industry:i%5===1?'咖啡 / 奶茶':i%5===3?'烘焙 / 甜品':i%5===4?'便利店 / 超市':'中餐厅',
        opens:inactive?[0,0,0]:[1+i%3,1+i%2,1],actions:inactive?0:1+i%3,growth,
        expires:renewal?'2026-11-'+String(5+i%24).padStart(2,'0'):'2027-0'+(1+i%6)+'-18',
        renewal,broadband:i%3===0?'1000M':'500M',plan:i%3===0?'协同版':'基础版',planEn:i%3===0?'Connected':'Basic',fee:i%3===0?239:99};
    });
  }
  function flags(m){return [m.opens.every(n=>n===0)?'inactive':null,m.growth>=10?'opportunity':null,m.renewal?'renewal':null].filter(Boolean);}
  function filterMerchants(list,filter,search=''){
    const term=search.trim().toLowerCase();
    return list.filter(m=>(filter==='all'||flags(m).includes(filter))&&(!term||[m.name,m.city,m.cityEn,m.id].some(x=>x.toLowerCase().includes(term))));
  }
  function validPhone(value){return /^1[3-9]\d{9}$/.test(value);}
  function maskPhone(value){return validPhone(value)?value.slice(0,3)+'****'+value.slice(-4):'—';}
  const api={signals,recommendation,makeMerchants,flags,filterMerchants,validPhone,maskPhone};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.WO_PARTNER=api;
})(typeof window!=='undefined'?window:globalThis);
