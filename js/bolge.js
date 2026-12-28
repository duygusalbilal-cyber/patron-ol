// Oyun içi iklim katsayıları. Ölçüm veya meteorolojik tahmin değildir.
export const profiles=[
 ['Akdeniz kıyısı',12,33,55,'Adana Antalya Hatay Mersin Muğla Osmaniye'],
 ['Ege kıyısı',9,30,47,'İzmir Aydın Manisa'],
 ['Doğu yaylası',-9,21,42,'Ağrı Ardahan Bayburt Bitlis Erzurum Hakkâri Kars Muş Van'],
 ['Dağlık iç kesim',-3,24,36,'Afyonkarahisar Bingöl Bolu Çankırı Erzincan Gümüşhane Kastamonu Kayseri Kütahya Nevşehir Niğde Sivas Tunceli Yozgat Şırnak'],
 ['Karadeniz kıyısı',7,24,70,'Artvin Giresun Ordu Rize Samsun Sinop Trabzon Zonguldak Bartın'],
 ['Güneydoğu',5,34,32,'Adıyaman Batman Diyarbakır Gaziantep Kilis Mardin Siirt Şanlıurfa'],
 ['Marmara',5,27,49,'Balıkesir Bilecik Bursa Çanakkale Edirne İstanbul Kırklareli Kocaeli Sakarya Tekirdağ Yalova Düzce'],
 ['İç Anadolu ve geçiş',1,27,29,'Ankara Aksaray Kırıkkale Kırşehir Eskişehir Konya Karaman Amasya Burdur Çorum Denizli Elazığ Isparta Malatya Kahramanmaraş Tokat Uşak Karabük Iğdır']
];
export function forecast(name,season,day){
 const [zone,low,high,wet]=profiles.find(p=>p[4].split(' ').includes(name))||profiles.at(-1);
 const seed=[...name].reduce((n,c)=>n+c.charCodeAt(0),day*59);
 const winter=season==='kis',summer=season==='yaz';
 const t=Math.round((winter?low:summer?high:low+(high-low)*(season==='bahar'?.45:.56))+Math.sin(seed*13)*3);
 const hill=t-16, snow=winter&&t<=2;
 const damp=seed%100<wet+(summer?-25:winter?16:3);
 const choices=winter?(snow?['snow','snow','tipi','fog','quake']:['rain','rain','fog','hail','sel']):summer&&t>=29?['heat','heat','quake','yangin','simsek']:['rain','rain','fog','hail','simsek','sel','quake'];
 return {zone,t,hill,snow,damp,choices,winter,highland:winter&&hill<=1,summary:snow?'Merkezde kar':winter&&hill<=1?'Yükseklerde kar':damp?'Yağmur geçişleri':'Parçalı bulutlu'};
}
