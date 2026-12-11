// SP1037: Day 11.1 only. Sources: lecture slides 8–28; CĐR 15/01/2026.
export const days=["Khái niệm và phương pháp nghiên cứu","Cơ sở hình thành tư tưởng","Quá trình hình thành và phát triển","Độc lập dân tộc","Chủ nghĩa xã hội","Đảng Cộng sản Việt Nam","Nhà nước của dân, do dân, vì dân","Đại đoàn kết và đoàn kết quốc tế","Văn hóa và con người","Đạo đức và vận dụng"];
export type Part={title:string,text:string,visual:string[][],sourceSlides:number[],visualType:'compare'|'flow'|'timeline'|'tree',flow?:boolean};
export type Cluster={id:number,day:number,title:string,parts:Part[]};
export const clusters:Cluster[]=[
  {
    "id": 1,
    "day": 111,
    "title": "Khái niệm tư tưởng Hồ Chí Minh",
    "parts": [
      {
        "title": "Bản chất và phạm vi",
        "text": "Tư tưởng Hồ Chí Minh là một hệ thống quan điểm toàn diện và sâu sắc về những vấn đề cơ bản của cách mạng Việt Nam.",
        "visual": [
          [
            "Hệ thống quan điểm",
            "Toàn diện và sâu sắc"
          ],
          [
            "Phạm vi",
            "Những vấn đề cơ bản của cách mạng Việt Nam"
          ]
        ],
        "sourceSlides": [
          8
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Ba nguồn lý luận",
        "text": "Đó là kết quả vận dụng và phát triển sáng tạo chủ nghĩa Mác - Lênin vào điều kiện cụ thể của nước ta, kế thừa và phát triển truyền thống tốt đẹp của dân tộc, tiếp thu tinh hoa văn hóa nhân loại.",
        "visual": [
          [
            "Mác - Lênin",
            "Vận dụng, phát triển sáng tạo"
          ],
          [
            "Truyền thống dân tộc",
            "Kế thừa, phát triển"
          ],
          [
            "Tinh hoa nhân loại",
            "Tiếp thu"
          ]
        ],
        "sourceSlides": [
          8
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Giá trị",
        "text": "Tư tưởng Hồ Chí Minh là tài sản tinh thần vô cùng to lớn và quý giá của Đảng và dân tộc ta, mãi mãi soi đường cho sự nghiệp cách mạng của nhân dân ta giành thắng lợi.",
        "visual": [
          [
            "Tài sản tinh thần",
            "Đảng và dân tộc"
          ],
          [
            "Giá trị chỉ đường",
            "Sự nghiệp cách mạng"
          ]
        ],
        "sourceSlides": [
          8
        ],
        "visualType": "compare",
        "flow": false
      }
    ]
  },
  {
    "id": 2,
    "day": 111,
    "title": "Nhận thức và ghi nhận",
    "parts": [
      {
        "title": "Ghi nhận quốc tế",
        "text": "Năm 1987, UNESCO ra nghị quyết ghi nhận năm 1990 là dịp kỷ niệm 100 năm ngày sinh Chủ tịch Hồ Chí Minh, anh hùng giải phóng dân tộc và nhà văn hóa kiệt xuất của Việt Nam.",
        "visual": [
          [
            "1987",
            "Nghị quyết UNESCO"
          ],
          [
            "1990",
            "Kỷ niệm 100 năm ngày sinh"
          ]
        ],
        "sourceSlides": [
          12
        ],
        "visualType": "timeline",
        "flow": true
      },
      {
        "title": "Đại hội VII",
        "text": "Đại hội VII năm 1991 khẳng định Đảng lấy chủ nghĩa Mác - Lênin và tư tưởng Hồ Chí Minh làm nền tảng tư tưởng, kim chỉ nam cho hành động. Đây là cột mốc nhận thức của Đảng.",
        "visual": [
          [
            "1991",
            "Đại hội VII"
          ],
          [
            "Mác - Lênin + TTHCM",
            "Nền tảng tư tưởng, kim chỉ nam"
          ]
        ],
        "sourceSlides": [
          10,
          11
        ],
        "visualType": "timeline",
        "flow": true
      }
    ]
  },
  {
    "id": 3,
    "day": 111,
    "title": "Đối tượng và phương pháp luận",
    "parts": [
      {
        "title": "Hai đối tượng",
        "text": "Môn học nghiên cứu toàn bộ quan điểm của Hồ Chí Minh thể hiện trong di sản của Người và quá trình hệ thống quan điểm ấy vận động trong thực tiễn.",
        "visual": [
          [
            "Di sản",
            "Hệ thống quan điểm"
          ],
          [
            "Thực tiễn",
            "Quá trình vận động của quan điểm"
          ]
        ],
        "sourceSlides": [
          14
        ],
        "visualType": "flow",
        "flow": true
      },
      {
        "title": "Cơ sở và mục tiêu",
        "text": "Phương pháp luận dựa trên chủ nghĩa duy vật biện chứng và duy vật lịch sử của Mác - Lênin. Giải phóng con người là thước đo hiệu quả tư duy và hoạt động cách mạng.",
        "visual": [
          [
            "Duy vật biện chứng + duy vật lịch sử",
            "Cơ sở phương pháp luận"
          ],
          [
            "Giải phóng con người",
            "Mục tiêu, thước đo"
          ]
        ],
        "sourceSlides": [
          16,
          18
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Hai nguyên tắc thống nhất",
        "text": "Thống nhất tính đảng và tính khoa học: giữ lập trường giai cấp công nhân, quan điểm Mác - Lênin và đường lối của Đảng, đồng thời bảo đảm khách quan. Thống nhất lý luận và thực tiễn: đưa lý luận vào công việc thực tế.",
        "visual": [
          [
            "Đảng - khoa học",
            "Lập trường + khách quan"
          ],
          [
            "Lý luận - thực tiễn",
            "Vận dụng vào thực tế"
          ]
        ],
        "sourceSlides": [
          17,
          19
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Ba quan điểm nghiên cứu",
        "text": "Lịch sử - cụ thể: xét đúng hoàn cảnh. Toàn diện và hệ thống: xét mối liên hệ quanh hạt nhân độc lập, tự do, dân chủ và chủ nghĩa xã hội. Kế thừa và phát triển: đổi mới để thích nghi.",
        "visual": [
          [
            "Lịch sử - cụ thể",
            "Hoàn cảnh"
          ],
          [
            "Toàn diện - hệ thống",
            "Mối liên hệ"
          ],
          [
            "Kế thừa - phát triển",
            "Đổi mới"
          ]
        ],
        "sourceSlides": [
          20,
          22,
          24,
          25
        ],
        "visualType": "compare",
        "flow": false
      }
    ]
  },
  {
    "id": 4,
    "day": 111,
    "title": "Phương pháp và ý nghĩa học tập",
    "parts": [
      {
        "title": "Ba nhóm phương pháp",
        "text": "Phương pháp lôgíc và lịch sử; phân tích văn bản kết hợp nghiên cứu hoạt động thực tiễn của Hồ Chí Minh; phương pháp chuyên ngành, liên ngành.",
        "visual": [
          [
            "Lôgíc và lịch sử",
            "Trình tự và bản chất"
          ],
          [
            "Văn bản và thực tiễn",
            "Kết hợp hai nguồn"
          ],
          [
            "Chuyên ngành, liên ngành",
            "Góc nhìn nghiên cứu"
          ]
        ],
        "sourceSlides": [
          26
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Ba ý nghĩa học tập",
        "text": "Học môn này giúp nâng cao năng lực tư duy lý luận; giáo dục và thực hành đạo đức cách mạng, củng cố niềm tin khoa học, trau dồi tình cảm cách mạng, bồi dưỡng lòng yêu nước; rèn luyện phương pháp và phong cách công tác.",
        "visual": [
          [
            "Tư duy",
            "Năng lực lý luận"
          ],
          [
            "Đạo đức",
            "Niềm tin, tình cảm, lòng yêu nước"
          ],
          [
            "Phong cách",
            "Phương pháp công tác"
          ]
        ],
        "sourceSlides": [
          28
        ],
        "visualType": "compare",
        "flow": false
      }
    ]
  }
];
export const clustersForDay=(day:number)=>clusters.filter(c=>c.day===day);
export type EventKind='segment'|'star'|'self_report'|'segment_star';
export type ShadowEvent={user_id:string,event_id:string,cluster_id:number,kind:EventKind,value:number,created_at?:string};
export function clusterState(events:ShadowEvent[],id:number){const entries=events.filter(e=>e.cluster_id===id);const selfReported=entries.some(e=>e.kind==='self_report');const done=new Set(entries.filter(e=>e.kind==='segment').map(e=>e.value));const star=entries.filter(e=>e.kind==='star').at(-1)?.value===1;const c=clusters.find(x=>x.id===id);return {selfReported,done,star,completed:selfReported||!!c&&c.parts.every((_,i)=>done.has(i))};}
export const shadowDay=(n:number)=>n>=111&&n<=121&&Number.isInteger(n);
export const norm=(s:string)=>s.normalize('NFC').toLocaleLowerCase('vi');
export const matches=(a:string,b:string)=>norm(a)===norm(b);

/** Count actual completed ordinals, not whole clusters. Self-reported clusters count as complete. */
export function segmentProgress(list:Cluster[],state:(id:number)=>ReturnType<typeof clusterState>){
 const segments=list.flatMap(c=>{const v=state(c.id);return c.parts.map((_,index)=>({clusterId:c.id,index,done:v.selfReported||v.done.has(index)}));});
 const total=segments.length,done=segments.filter(x=>x.done).length;
 return {segments,total,done,percent:total?Math.floor(done/total*100):0};
}

/** Encoded value: ordinal * 2 + enabled; legacy cluster stars remain separate. */
export function segmentStarValue(index:number,enabled:boolean){if(!Number.isInteger(index)||index<0||index>5)throw Error('Đoạn không hợp lệ');return index*2+(enabled?1:0);}
export function starredSegments(events:ShadowEvent[],cluster:Cluster){
 const result=new Set<number>();
 for(const e of events){if(e.cluster_id!==cluster.id||e.kind!=='segment_star'||!Number.isInteger(e.value)||e.value<0||e.value>11)continue;const index=Math.floor(e.value/2);if(index>=cluster.parts.length)continue;if(e.value%2)result.add(index);else result.delete(index);}
 return result;
}
export function starredItems(list:Cluster[],getStars:(c:Cluster)=>Set<number>){return list.flatMap(cluster=>cluster.parts.flatMap((_,index)=>getStars(cluster).has(index)?[{cluster,index}]:[]));}

export type ShadowItem={cluster:Cluster,index:number};
export const shadowItemKey=(item:ShadowItem)=>item.cluster.id+':'+item.index;
export function adjacentShadowItem(items:ShadowItem[],item:ShadowItem,delta:-1|1){const i=items.findIndex(x=>shadowItemKey(x)===shadowItemKey(item));return i<0?undefined:items[i+delta];}
export function chooseShadowItem(items:ShadowItem[],selectedKey:string|null,state:(id:number)=>ReturnType<typeof clusterState>){
 return (selectedKey===null?undefined:items.find(x=>shadowItemKey(x)===selectedKey))??items.find(x=>{const v=state(x.cluster.id);return !v.completed&&!v.done.has(x.index);});
}
