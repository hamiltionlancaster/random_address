/**
 * 随机地址生成器 - Cloudflare Worker
 * UI: 暖米白 / 橄榄绿 / 编辑式排版
 * 地址数据: OpenStreetMap Nominatim Reverse Geocoding
 *
 * 部署方式：
 * 1. 将本文件完整复制到 Cloudflare Worker 编辑器。
 * 2. 保存并部署。
 * 3. 访问 Worker 域名。
 *
 * 注意：
 * - Nominatim 公共实例有使用政策：应用整体最多 1 次请求/秒，
 *   必须缓存并提供可识别的 User-Agent/Referer。
 * - 本 Worker 的简单延时不能在多个并发实例之间实现全局限速。
 *   正式高频使用请换成有 API Key/服务配额的地理编码服务，
 *   或自建 Nominatim。
 * - 页面生成的姓名和电话号码是随机模拟数据；地图地址来自 OSM，
 *   不代表该姓名/电话与真实住户有关。
 */

const countryCoordinates = {
  US: [{lat:37.7749,lng:-122.4194},{lat:34.0522,lng:-118.2437}],
  UK: [{lat:51.5074,lng:-0.1278},{lat:53.4808,lng:-2.2426}],
  FR: [{lat:48.8566,lng:2.3522},{lat:45.7640,lng:4.8357}],
  DE: [{lat:52.5200,lng:13.4050},{lat:48.1351,lng:11.5820}],
  CN: [{lat:39.9042,lng:116.4074},{lat:31.2304,lng:121.4737},{lat:23.1291,lng:113.2644},{lat:30.6799,lng:104.0679},{lat:30.2582,lng:120.1646}],
  TW: [{lat:25.0330,lng:121.5654},{lat:22.6273,lng:120.3014}],
  HK: [{lat:22.3193,lng:114.1694},{lat:22.3964,lng:114.1095}],
  JP: [{lat:35.6895,lng:139.6917},{lat:34.6937,lng:135.5023}],
  IN: [{lat:28.6139,lng:77.2090},{lat:19.0760,lng:72.8777}],
  AU: [{lat:-33.8688,lng:151.2093},{lat:-37.8136,lng:144.9631}],
  BR: [{lat:-23.5505,lng:-46.6333},{lat:-22.9068,lng:-43.1729}],
  CA: [{lat:43.651070,lng:-79.347015},{lat:45.501690,lng:-73.567253}],
  RU: [{lat:55.7558,lng:37.6173},{lat:59.9343,lng:30.3351}],
  ZA: [{lat:-33.9249,lng:18.4241},{lat:-26.2041,lng:28.0473}],
  MX: [{lat:19.4326,lng:-99.1332},{lat:20.6597,lng:-103.3496}],
  KR: [{lat:37.5665,lng:126.9780},{lat:35.1796,lng:129.0756}],
  IT: [{lat:41.9028,lng:12.4964},{lat:45.4642,lng:9.1900}],
  ES: [{lat:40.4168,lng:-3.7038},{lat:41.3851,lng:2.1734}],
  TR: [{lat:41.0082,lng:28.9784},{lat:39.9334,lng:32.8597}],
  SA: [{lat:24.7136,lng:46.6753},{lat:21.3891,lng:39.8579}],
  AR: [{lat:-34.6037,lng:-58.3816},{lat:-31.4201,lng:-64.1888}],
  EG: [{lat:30.0444,lng:31.2357},{lat:31.2156,lng:29.9553}],
  NG: [{lat:6.5244,lng:3.3792},{lat:9.0579,lng:7.4951}],
  ID: [{lat:-6.2088,lng:106.8456},{lat:-7.7956,lng:110.3695}]
};

const namesByCountry = {
  CN:{first:["Li", "Wang", "Zhang", "Liu", "Chen", "Yang", "Huang", "Zhao", "Wu", "Zhou", "Xu", "Sun", "Ma", "Zhu", "Hu", "Guo", "He", "Gao", "Lin", "Zheng", "Luo", "Liang", "Song", "Zheng", "Xie", "Han", "Tang", "Feng", "Yu", "Dong", "Xiao", "Cheng", "Cao", "Yuan", "Deng", "Fu", "Shen", "Zeng", "Peng", "Lu", "Su", "Jiang", "Cai", "Jia", "Ding", "Wei", "Xue", "Ye", "Yan", "Pan", "Du", "Dai", "Xia", "Zhong", "Tian", "Ren", "Yao", "Jiang", "Bai", "Tan", "Nie", "Mo", "Kong", "Shao", "Qiu"],last:["Wei", "Fang", "Na", "Xiuying", "Min", "Jing", "Qiang", "Lei", "Jun", "Yong", "Yan", "Jie", "Tao", "Ming", "Chao", "Xiulan", "Xia", "Ping", "Hao", "Rui", "Chen", "Yu", "Xin", "Yi", "Lin", "Jia", "Wen", "Hao", "Zhihao", "Yuchen", "Yuxuan", "Zihan", "Yutong", "Xinyi", "Yifan", "Zihan", "Zihan", "Meilin", "Lili", "Xiaoyu", "Yuhan", "Yiming", "Zihan", "Ziyu", "Zixuan", "Haoran", "Yuxin"]},
  JP:{first:["Sato", "Suzuki", "Takahashi", "Tanaka", "Watanabe", "Ito", "Yamamoto", "Nakamura", "Kobayashi", "Kato", "Yoshida", "Yamada", "Sasaki", "Yamaguchi", "Matsumoto", "Inoue", "Kimura", "Hayashi", "Shimizu", "Mori", "Abe", "Ikeda", "Hashimoto", "Ishikawa", "Yamashita", "Ogawa", "Ishii", "Hasegawa", "Goto", "Okada", "Fujita", "Maeda", "Fujii", "Nishimura", "Nakajima", "Aoki", "Nakagawa", "Harada", "Otsuka", "Murakami"],last:["Haruto", "Ren", "Yuto", "Sota", "Yuki", "Haruki", "Sora", "Minato", "Riku", "Kaito", "Hinata", "Itsuki", "Takeru", "Daiki", "Takumi", "Shota", "Hiroto", "Aoi", "Yui", "Hina", "Sakura", "Mei", "Akari", "Mio", "Rin", "Hana", "Nanami", "Misaki", "Airi", "Koharu", "Himari", "Nao", "Ayaka", "Yuna", "Rina", "Saki", "Emi"]},
  KR:{first:["Kim", "Lee", "Park", "Choi", "Jung", "Kang", "Cho", "Yoon", "Jang", "Lim", "Han", "Oh", "Seo", "Shin", "Kwon", "Hwang", "Ahn", "Song", "Jeon", "Hong", "Yoo", "Ko", "Moon", "Yang", "Son", "Bae", "Baek", "Heo", "Nam", "Shim", "No", "Ha", "Kwak", "Sung", "Cha", "Joo", "Woo", "Gu", "Min", "Ryu"],last:["Minjun", "Seojun", "Doyun", "Jiho", "Jihun", "Hyunwoo", "Junseo", "Yejun", "Siwoo", "Hajun", "Eunwoo", "Geonwoo", "Seoyeon", "Seoyun", "Jiwoo", "Seohyun", "Minseo", "Hayoon", "Sua", "Jiwon", "Yuna", "Chaewon", "Somin", "Jisoo", "Haneul", "Yujin", "Sujin", "Nari", "Jimin", "Taeyang", "Junhyuk", "Donghyun"]},
  TW:{first:["Chen", "Lin", "Huang", "Chang", "Lee", "Wang", "Wu", "Liu", "Tsai", "Yang", "Hsu", "Kuo", "Chou", "Liao", "Hsieh", "Yen", "Chiang", "Pan", "Guo", "Zeng", "Hong", "Xu", "Cai", "Zheng", "Xie", "Zhang", "Su", "Ye", "Fang", "Shen", "Lu", "Qiu", "He", "Gao", "Peng", "Zhu", "Luo", "Song"],last:["Zhiming", "Jianhong", "Junjie", "Yijun", "Shufen", "Meiling", "Yating", "Jiahao", "Zhihao", "Shuhui", "Weihao", "Yuchen", "Yuxuan", "Chiahao", "Chiawei", "Mingzhe", "Yuting", "Peiyu", "Yuxin", "Hsin", "Yi", "Ting", "Wei", "Jie", "Hao", "Ming", "Yu", "Chen", "An", "Ting", "Hui", "Ling", "Chia", "Ling", "Chih", "Wei"]},
  HK:{first:["Chan", "Lee", "Wong", "Cheung", "Lau", "Wang", "Ng", "Cheng", "Leung", "Ho", "Lam", "Liu", "Yip", "Kwok", "Ma", "Tang", "Choi", "Hui", "Leung", "Fong", "Poon", "Yuen", "Mak", "Tsang", "Kwan", "Lo", "Au", "Tong", "Luk", "Wan", "Chiu", "Tam", "Koo"],last:["Chiming", "Kayan", "Junjie", "Wingsze", "Kaming", "Meiling", "Kahao", "Winger", "Chihao", "Shukfan", "Kahei", "Tszching", "Hoiying", "Yatlong", "Chunhei", "Lokman", "Hoiwan", "Tszyan", "Wingki", "Chunlok", "Yuenman", "Ka", "Chun", "Wai", "Ming", "Ho", "Yin", "Hei", "Yan", "Chi", "Lam"]},
  US:{first:["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson", "Walker", "Young", "Allen", "King", "Wright", "Scott", "Torres", "Nguyen", "Hill", "Flores", "Green", "Adams", "Nelson", "Baker", "Hall", "Rivera", "Campbell", "Mitchell", "Carter", "Roberts", "Gomez", "Phillips", "Evans", "Turner", "Diaz", "Parker", "Cruz", "Edwards", "Collins", "Reyes", "Stewart", "Morris", "Morales", "Murphy", "Cook", "Rogers", "Gutierrez", "Ortiz", "Morgan", "Cooper", "Peterson", "Bailey", "Reed", "Kelly", "Howard", "Ramos", "Kim", "Cox", "Ward", "Richardson", "Watson", "Brooks", "Chavez", "Wood", "James", "Bennett", "Gray", "Mendoza", "Ruiz", "Hughes", "Price", "Alvarez", "Castillo", "Sanders", "Patel", "Myers", "Long", "Ross", "Foster", "Jimenez", "Powell", "Jenkins", "Perry", "Russell", "Sullivan", "Bell", "Coleman", "Butler", "Henderson", "Barnes", "Gonzales", "Fisher", "Vasquez", "Simmons", "Romero", "Jordan", "Patterson", "Alexander", "Hamilton", "Graham", "Reynolds", "Griffin", "Wallace"],last:["James", "John", "Robert", "Michael", "William", "David", "Richard", "Joseph", "Thomas", "Christopher", "Daniel", "Matthew", "Anthony", "Donald", "Mark", "Paul", "Steven", "Andrew", "Joshua", "Kenneth", "Kevin", "Brian", "George", "Edward", "Ronald", "Timothy", "Jason", "Jeffrey", "Ryan", "Jacob", "Gary", "Nicholas", "Eric", "Jonathan", "Stephen", "Larry", "Justin", "Scott", "Brandon", "Benjamin", "Samuel", "Raymond", "Gregory", "Frank", "Alexander", "Patrick", "Jack", "Dennis", "Jerry", "Tyler", "Aaron", "Jose", "Henry", "Douglas", "Peter", "Noah", "Ethan", "Liam", "Mason", "Logan", "Lucas", "Oliver", "Elijah", "Aiden", "Sebastian", "Owen", "Wyatt", "Carter", "Julian", "Leo", "Isaac", "Dylan", "Luke", "Gabriel", "Anthony"]},
  UK:{first:["Smith", "Jones", "Williams", "Taylor", "Brown", "Davies", "Evans", "Wilson", "Thomas", "Roberts", "Johnson", "Walker", "Wright", "Robinson", "Thompson", "White", "Hughes", "Edwards", "Green", "Lewis", "Wood", "Harris", "Martin", "Jackson", "Clarke", "Clark", "James", "Morgan", "Cooper", "King", "Lee", "Baker", "Harrison", "Morgan", "Allen", "Scott", "Phillips", "Watson", "Parker", "Price", "Bennett", "Young", "Richardson", "Cox", "Ward", "Turner", "Morris", "Bailey", "Bell", "Shaw", "Murphy", "Miller", "Mason", "Webb", "Kelly", "Simpson", "Foster", "Ellis", "Matthews", "Gray", "Chapman", "Hunt", "Palmer", "Holmes", "Mills", "Rogers", "Barnes", "Knight"],last:["Oliver", "Jack", "Harry", "George", "Noah", "Charlie", "Jacob", "Oscar", "William", "Leo", "Arthur", "Henry", "Thomas", "Freddie", "Alfie", "Theodore", "Archie", "Joshua", "Alexander", "James", "Edward", "Lucas", "Ethan", "Isaac", "Max", "Daniel", "Samuel", "Joseph", "Finley", "Theo", "Sebastian", "Adam", "Dylan", "Benjamin", "Mason", "Logan", "Harrison", "Rory", "Reuben", "Toby", "Felix", "Louis", "Hugo", "Arlo", "Jude", "Freddie", "Amelia", "Olivia", "Isla", "Ava", "Lily", "Emily", "Sophia", "Grace", "Mia", "Poppy", "Ella", "Evie", "Florence", "Alice", "Charlotte", "Rosie", "Ivy", "Freya"]},
  FR:{first:["Martin", "Bernard", "Dubois", "Thomas", "Robert", "Richard", "Petit", "Durand", "Leroy", "Moreau", "Simon", "Laurent", "Lefebvre", "Michel", "Garcia", "David", "Bertrand", "Roux", "Vincent", "Fournier", "Morel", "Girard", "Andre", "Lefevre", "Mercier", "Dupont", "Lambert", "Bonnet", "Francois", "Martinez", "Legrand", "Gauthier", "Faure", "Rousseau", "Blanc", "Guerin", "Muller", "Henry", "Roussel", "Nicolas", "Perrin", "Morin", "Mathieu", "Clement", "Giraud", "Dumont", "Lopez", "Fontaine", "Chevalier", "Robin", "Masson", "Sanchez", "Gerard", "Nguyen"],last:["Lucas", "Louis", "Gabriel", "Arthur", "Jules", "Hugo", "Leo", "Adam", "Raphael", "Paul", "Mael", "Noah", "Liam", "Ethan", "Nathan", "Theo", "Tomantine", "Mathis", "Sacha", "Enzo", "Gabin", "Nolan", "Antoine", "Victor", "Raphael", "Maxime", "Augustin", "Clement", "Alexandre", "Simon", "Martin", "Nicolas", "Pierre", "Thomas", "Julien", "Alexandre", "Baptiste", "Adrien", "Camille", "Emma", "Jade", "Louise", "Alice", "Chloé", "Inès", "Manon", "Léa", "Lina", "Rose", "Anna", "Mia", "Zoé", "Juliette", "Sarah"]},
  DE:{first:["Mueller", "Schmidt", "Schneider", "Fischer", "Weber", "Meyer", "Wagner", "Becker", "Schulz", "Hoffmann", "Schafer", "Koch", "Bauer", "Richter", "Klein", "Wolf", "Neumann", "Schwarz", "Zimmermann", "Braun", "Krueger", "Hartmann", "Lange", "Schmitt", "Werner", "Schmitz", "Krause", "Meier", "Lehmann", "Schmid", "Schulze", "Maier", "Köhler", "Herrmann", "König", "Walter", "Mayer", "Huber", "Kaiser", "Fuchs", "Peters", "Lang", "Scholz", "Möller", "Weiß", "Jung", "Hahn", "Vogel", "Keller", "Günther", "Frank", "Berger", "Roth"],last:["Ben", "Paul", "Leon", "Noah", "Luis", "Finn", "Felix", "Jonas", "Maximilian", "Henry", "Elias", "Emil", "Liam", "Theo", "Lukas", "Anton", "Jakob", "Moritz", "Alexander", "David", "Simon", "Jan", "Tim", "Julian", "Erik", "Oskar", "Matteo", "Niklas", "Jonathan", "Philipp", "Florian", "Sebastian", "Marie", "Sophie", "Emilia", "Emma", "Mia", "Hannah", "Lina", "Anna", "Clara", "Johanna", "Lea", "Lena", "Luisa", "Laura", "Charlotte", "Leonie", "Greta", "Frieda", "Ella"]},
  IT:{first:["Rossi", "Ferrari", "Russo", "Bianchi", "Romano", "Gallo", "Costa", "Fontana", "Conti", "Esposito", "Ricci", "Bruno", "Moretti", "Mariani", "Rizzo", "Lombardi", "Barbieri", "Giordano", "Caruso", "Mancini", "Ferrara", "Santoro", "Rinaldi", "Leone", "Longo", "Martinelli", "Greco", "Colombo", "De", "Luca", "Marchetti", "Villa", "Serra", "Farina", "Coppola", "Messina", "Testa", "Grasso", "Pellegrini", "Vitale", "Benedetti", "Parisi", "Amato", "Silvestri"],last:["Leonardo", "Francesco", "Alessandro", "Lorenzo", "Matteo", "Andrea", "Gabriele", "Marco", "Antonio", "Giuseppe", "Tommaso", "Riccardo", "Edoardo", "Federico", "Luca", "Davide", "Mattia", "Pietro", "Giovanni", "Samuele", "Nicolò", "Filippo", "Simone", "Michele", "Elia", "Christian", "Giulio", "Emma", "Sofia", "Aurora", "Giulia", "Ginevra", "Alice", "Beatrice", "Vittoria", "Ludovica", "Chiara", "Martina", "Sara", "Francesca", "Anna", "Camilla", "Giorgia"]},
  ES:{first:["Garcia", "Rodriguez", "Gonzalez", "Fernandez", "Lopez", "Martinez", "Sanchez", "Perez", "Martin", "Gomez", "Ruiz", "Hernandez", "Jimenez", "Diaz", "Moreno", "Alvarez", "Munoz", "Romero", "Alonso", "Gutierrez", "Navarro", "Torres", "Dominguez", "Vazquez", "Ramos", "Gil", "Serrano", "Blanco", "Molina", "Morales", "Suarez", "Ortega", "Delgado", "Castro", "Ortiz", "Rubio", "Marin", "Sanz", "Iglesias", "Medina", "Garrido", "Castillo", "Cortes", "Santos", "Lozano", "Guerrero", "Cano", "Prieto", "Mendez", "Cruz"],last:["Antonio", "Jose", "Manuel", "Francisco", "David", "Juan", "Miguel", "Javier", "Rafael", "Carlos", "Daniel", "Alejandro", "Pablo", "Sergio", "Diego", "Mario", "Adrian", "Hugo", "Alvaro", "Marcos", "Lucas", "Mateo", "Martin", "Nicolas", "Leo", "Gabriel", "Bruno", "Thiago", "Lucia", "Sofia", "Martina", "Maria", "Julia", "Paula", "Valeria", "Emma", "Daniela", "Carla", "Alba", "Sara", "Carmen", "Vega", "Elena", "Irene", "Noa"]},
  BR:{first:["Silva", "Santos", "Oliveira", "Souza", "Rodrigues", "Ferreira", "Alves", "Pereira", "Lima", "Gomes", "Costa", "Ribeiro", "Martins", "Carvalho", "Almeida", "Lopes", "Soares", "Fernandes", "Vieira", "Barbosa", "Rocha", "Dias", "Nascimento", "Andrade", "Moreira", "Nunes", "Marques", "Freitas", "Mendes", "Barbosa", "Cardoso", "Ramos", "Goncalves", "Santana", "Teixeira", "Cavalcanti", "Araujo", "Monteiro", "Batista", "Campos", "Reis", "Correia", "Machado"],last:["Miguel", "Arthur", "Heitor", "Pedro", "Davi", "Gabriel", "Bernardo", "Lucas", "Matheus", "Rafael", "Enzo", "Theo", "Nicolas", "Lorenzo", "Guilherme", "Samuel", "Gustavo", "Felipe", "Henrique", "Murilo", "Benicio", "João", "Vitor", "Lorenzo", "Eduardo", "Joaquim", "Caio", "Lucca", "Maria", "Alice", "Helena", "Laura", "Valentina", "Sophia", "Manuela", "Isabella", "Heloisa", "Julia", "Beatriz"]},
  RU:{first:["Ivanov", "Smirnov", "Kuznetsov", "Popov", "Vasiliev", "Petrov", "Sokolov", "Mikhailov", "Fedorov", "Morozov", "Volkov", "Alekseev", "Lebedev", "Semenov", "Egorov", "Pavlov", "Kozlov", "Stepanov", "Nikolaev", "Orlov", "Andreev", "Makarov", "Nikitin", "Zakharov", "Zaitsev", "Solovyov", "Borisov", "Yakovlev", "Grigoryev", "Romanov", "Vorobyov", "Sergeev", "Kuzmin", "Frolov", "Alexandrov", "Dmitriev", "Gusev", "Kiselev"],last:["Alexander", "Dmitry", "Maxim", "Ivan", "Andrey", "Mikhail", "Artem", "Daniel", "Roman", "Sergey", "Nikita", "Kirill", "Egor", "Ilya", "Matvey", "Alexey", "Pavel", "Denis", "Anton", "Timur", "Vladislav", "Konstantin", "Oleg", "Yuri", "Viktor", "Mark", "Lev", "Artyom", "Maria", "Anna", "Anastasia", "Daria", "Sofia", "Polina", "Alina", "Ekaterina", "Victoria", "Natalia", "Elena", "Irina", "Olga"]},
  IN:{first:["Kumar", "Singh", "Sharma", "Patel", "Gupta", "Shah", "Verma", "Rao", "Reddy", "Joshi", "Mehta", "Malhotra", "Nair", "Iyer", "Das", "Kapoor", "Mishra", "Jain", "Desai", "Choudhary", "Yadav", "Khan", "Ali", "Sheikh", "Banerjee", "Mukherjee", "Chatterjee", "Agarwal", "Sinha", "Bose", "Menon", "Pillai", "Kulkarni", "Bhat", "Rao", "Ranganathan", "Trivedi", "Pandey", "Thakur", "Ghosh", "Roy"],last:["Aarav", "Vihaan", "Vivaan", "Aditya", "Arjun", "Reyansh", "Ayaan", "Sai", "Krishna", "Ishaan", "Rohan", "Rahul", "Aryan", "Kabir", "Devansh", "Dhruv", "Atharv", "Ananya", "Diya", "Saanvi", "Aadhya", "Isha", "Priya", "Anika", "Meera", "Kavya", "Riya", "Ishita", "Nisha", "Aanya", "Myra", "Kiara", "Aarohi", "Advika"]},
  AU:{first:["Smith", "Jones", "Williams", "Brown", "Wilson", "Taylor", "Johnson", "White", "Anderson", "Thompson", "Martin", "Walker", "Lee", "Harris", "Ryan", "Robinson", "Kelly", "King", "Campbell", "Mitchell", "Roberts", "Turner", "Phillips", "Parker", "Evans", "Edwards", "Collins", "Stewart", "Morris", "Murphy", "Cooper", "Richardson", "Cox", "Howard", "Ward", "Watson", "Bennett", "Gray", "James", "Clarke", "Wright"],last:["Oliver", "William", "Jack", "Noah", "Thomas", "James", "Lucas", "Henry", "Ethan", "Alexander", "Liam", "Leo", "Charlie", "Harry", "Oscar", "Theodore", "Archie", "Hudson", "Levi", "Elijah", "Mason", "Hunter", "Samuel", "Max", "Benjamin", "Harrison", "Sebastian", "Amelia", "Charlotte", "Isla", "Olivia", "Ava", "Mia", "Grace", "Chloe", "Ella", "Harper", "Matilda", "Ruby", "Sophie", "Ivy", "Evie", "Zoe"]},
  CA:{first:["Smith", "Brown", "Tremblay", "Martin", "Roy", "Wilson", "MacDonald", "Taylor", "Campbell", "Anderson", "Gagnon", "Lee", "Johnston", "White", "Thompson", "Wong", "Cote", "Bouchard", "Gauthier", "Morin", "Lavoie", "Fortin", "Gagne", "Ouellet", "Pelletier", "Belanger", "Bergeron", "Leblanc", "Simard", "Poirier", "Fournier", "Girard", "Beaulieu", "Richard", "Clark", "Young", "Scott", "King", "Adams", "Baker", "Nelson", "Mitchell", "Roberts", "Turner", "Phillips"],last:["Liam", "Noah", "Oliver", "William", "James", "Benjamin", "Lucas", "Henry", "Theodore", "Jack", "Leo", "Thomas", "Ethan", "Jacob", "Logan", "Mason", "Alexander", "Owen", "Elijah", "Lucas", "Gabriel", "Daniel", "Mateo", "Samuel", "Nathaniel", "Levi", "Ethan", "Charlotte", "Olivia", "Emma", "Amelia", "Sophia", "Ava", "Mia", "Chloe", "Lily", "Isla", "Ella", "Nora", "Grace", "Zoe", "Victoria", "Alice"]},
  MX:{first:["Garcia", "Rodriguez", "Martinez", "Lopez", "Gonzalez", "Perez", "Sanchez", "Ramirez", "Torres", "Flores", "Rivera", "Gomez", "Diaz", "Cruz", "Morales", "Reyes", "Gutierrez", "Ortiz", "Chavez", "Ruiz", "Alvarez", "Mendoza", "Vasquez", "Jimenez", "Romero", "Herrera", "Medina", "Aguilar", "Castro", "Vargas", "Rojas", "Castillo", "Ramos", "Dominguez", "Silva", "Delgado", "Soto", "Contreras", "Luna", "Salazar"],last:["Santiago", "Mateo", "Sebastian", "Leonardo", "Diego", "Daniel", "Gabriel", "Adrian", "David", "Alexander", "Emiliano", "Matias", "Nicolas", "Samuel", "Benjamin", "Thiago", "Gael", "Angel", "Ian", "Joaquin", "Julian", "Maximiliano", "Carlos", "Miguel", "Andres", "Jose", "Luis", "Maria", "Sofia", "Valentina", "Regina", "Camila", "Ximena", "Isabella", "Valeria", "Mariana", "Fernanda", "Daniela"]},
  TR:{first:["Yilmaz", "Kaya", "Demir", "Sahin", "Celik", "Yildiz", "Erdogan", "Ozturk", "Aydin", "Ozdemir", "Arslan", "Dogan", "Kilic", "Aslan", "Cakir", "Koc", "Kurt", "Ozkan", "Simsek", "Polat", "Acar", "Korkmaz", "Guler", "Bulut", "Yavuz", "Keskin", "Bozkurt", "Gunes", "Tekin", "Aksoy", "Tas", "Kaplan"],last:["Yusuf", "Eymen", "Ömer", "Mustafa", "Ali", "Mehmet", "Ahmet", "Emir", "Hamza", "Ibrahim", "Kerem", "Arda", "Mirac", "Berat", "Can", "Burak", "Mert", "Kaan", "Efe", "Deniz", "Alp", "Zeynep", "Elif", "Defne", "Asya", "Eylül", "Azra", "Nehir", "Yağmur", "Duru", "Esra", "Merve", "Selin", "Buse"]},
  SA:{first:["Al-Saud", "Al-Sheikh", "Al-Rashid", "Al-Qahtani", "Al-Ghamdi", "Al-Zahrani", "Al-Dossari", "Al-Shammari", "Al-Otaibi", "Al-Harbi", "Al-Mutairi", "Al-Anazi", "Al-Subaie", "Al-Malki", "Al-Amri", "Al-Yami", "Al-Sulami", "Al-Juhani", "Al-Balawi", "Al-Qahtani", "Al-Faraj", "Al-Hassan", "Al-Mansour", "Al-Khaldi", "Al-Salem", "Al-Tamimi", "Al-Ahmad", "Al-Jaber", "Al-Najjar", "Al-Qahtani", "Al-Shehri"],last:["Mohammed", "Abdullah", "Ahmed", "Ali", "Omar", "Ibrahim", "Khalid", "Hassan", "Fahad", "Abdul", "Faisal", "Saad", "Sultan", "Nasser", "Turki", "Bandar", "Youssef", "Majed", "Rayan", "Nawaf", "Salman", "Mishal", "Abdulaziz", "Sara", "Nour", "Hala", "Reem", "Layan", "Abeer", "Amal", "Maha", "Fatima", "Aisha", "Maryam", "Dana", "Jana", "Lama", "Huda"]},
  AR:{first:["Gonzalez", "Rodriguez", "Garcia", "Fernandez", "Lopez", "Martinez", "Perez", "Romero", "Sanchez", "Diaz", "Alvarez", "Torres", "Ruiz", "Ramirez", "Flores", "Acosta", "Benitez", "Medina", "Herrera", "Suarez", "Aguirre", "Molina", "Castro", "Ortiz", "Silva", "Rojas", "Cabrera", "Vega", "Morales", "Pereyra", "Gutierrez", "Peralta", "Luna", "Sosa", "Dominguez"],last:["Mateo", "Thiago", "Benjamin", "Valentino", "Santiago", "Juan", "Lucas", "Martin", "Nicolas", "Joaquin", "Bautista", "Felipe", "Tomas", "Lautaro", "Francisco", "Agustin", "Facundo", "Ignacio", "Bruno", "Joaquin", "Emiliano", "Leonel", "Julian", "Emma", "Martina", "Catalina", "Sofia", "Valentina", "Isabella", "Olivia", "Alma", "Mia", "Julieta", "Camila", "Delfina", "Renata"]},
  EG:{first:["Mohamed", "Ahmed", "Mahmoud", "Ibrahim", "Ali", "Hassan", "Hussein", "Mostafa", "Kamal", "Samir", "Khalil", "Nasser", "Fathy", "Youssef", "Salem", "Adel", "Amin", "Farouk", "Mansour", "Said", "Abdelrahman", "El-Sayed", "El-Masry", "Hamdy", "Tarek", "Rashad", "Gaber", "Soliman", "Zaki", "Anwar"],last:["Omar", "Youssef", "Adam", "Malik", "Zain", "Hamza", "Kareem", "Hassan", "Ali", "Ibrahim", "Mahmoud", "Mostafa", "Amr", "Tamer", "Karim", "Mina", "Fares", "Seif", "Ahmed", "Yassin", "Mariam", "Nour", "Farida", "Jana", "Salma", "Malak", "Habiba", "Laila", "Yasmin", "Nada", "Aya", "Menna", "Huda", "Reem"]},
  NG:{first:["Okafor", "Adebayo", "Okonkwo", "Eze", "Oluwaseun", "Adegoke", "Afolabi", "Ogunleye", "Adeniyi", "Adesina", "Adeyemi", "Balogun", "Bello", "Ibrahim", "Musa", "Nwankwo", "Chukwu", "Obi", "Uche", "Nnamdi", "Ezeani", "Ojo", "Lawal", "Adekunle", "Olamide", "Akintola", "Okeke", "Onyekachi", "Adewale", "Olatunji", "Ezeh", "Nwachukwu"],last:["Oluwadamilare", "Oluwatobiloba", "Ayomide", "Temitope", "Oluwaseun", "Adebayo", "Chibuike", "Chisom", "Chidi", "Obinna", "Tunde", "Babatunde", "Emeka", "Kelechi", "Ifeanyi", "Olumide", "Femi", "Adeola", "Amara", "Adaeze", "Ngozi", "Zainab", "Aisha", "Fatima", "Ifunanya", "Chioma", "Nneka", "Tolu", "Yetunde", "Damilola"]},
  ID:{first:["Wijaya", "Kusuma", "Suryanto", "Halim", "Santoso", "Wibowo", "Susanto", "Hidayat", "Putra", "Saputra", "Pratama", "Setiawan", "Nugroho", "Kurniawan", "Gunawan", "Hartono", "Tan", "Lim", "Setyawan", "Purnama", "Maulana", "Ramadhan", "Firmansyah", "Permana", "Siregar", "Simanjuntak", "Situmorang", "Abdullah", "Sulaiman", "Yulianto", "Iskandar"],last:["Muhammad", "Ahmad", "Abdul", "Aditya", "Budi", "Dimas", "Eko", "Fajar", "Gading", "Hadi", "Rizky", "Agung", "Andi", "Bayu", "Rian", "Yoga", "Arif", "Rafi", "Putri", "Siti", "Dewi", "Ayu", "Indah", "Kartika", "Wulan", "Nur", "Aisyah", "Intan", "Citra", "Diah", "Melati", "Nabila", "Zahra"]},
  ZA:{first:["Nkosi", "Van", "der", "Merwe", "Botha", "Mkhize", "Khumalo", "Pretorius", "Venter", "Ndlovu", "Fourie", "Nel", "Dlamini", "Naidoo", "Jacobs", "Smith", "Williams", "Mokoena", "Molefe", "van", "Wyk", "Smit", "Botha", "Coetzee", "Steyn", "du", "Plessis", "Botha", "Marais", "Olivier", "Jansen", "Petersen"],last:["Bandile", "Themba", "Sipho", "Thabo", "Jabu", "Mandla", "Blessing", "Gift", "Lucky", "Precious", "Lethabo", "Kabelo", "Sibusiso", "Bongani", "Musa", "Siyabonga", "Ayanda", "Zanele", "Nomsa", "Lerato", "Naledi", "Thandiwe", "Amahle", "Buhle", "Nandi", "Palesa", "Karabo", "Thulani", "Lindiwe", "Kgomotso"]},
};

const phoneFormats = {
  US:{format:"+1 (XXX) XXX-XXXX",areaCodeRanges:[[201,989]]},
  CN:{format:"+86 1XX-XXXX-XXXX",mobilePrefix:["30","31","32","33","34","35","36","37","38","39","50","51","52","53","55","56","57","58","59","66","70","71","72","73","75","76","77","78","79","80","81","82","83","84","85","86","87","88","89"]},
  JP:{format:"+81 XX-XXXX-XXXX",mobilePrefix:["70","80","90"]},
  KR:{format:"+82 10-XXXX-XXXX"},
  UK:{format:"+44 7XXX XXXXXX",mobilePrefix:["7"]},
  FR:{format:"+33 6 XX XX XX XX",mobilePrefix:["6","7"]},
  DE:{format:"+49 15X XXXXXXXX",mobilePrefix:["15","16","17"]},
  TW:{format:"+886 9XX-XXX-XXX"},
  HK:{format:"+852 XXXX XXXX",mobilePrefix:["5","6","9"]},
  AU:{format:"+61 4XX XXX XXX",mobilePrefix:["4"]},
  CA:{format:"+1 (XXX) XXX-XXXX",areaCodeRanges:[[204,989]]},
  MX:{format:"+52 1XX XXX XXXX"},
  TR:{format:"+90 5XX XXX XXXX",mobilePrefix:["5"]},
  SA:{format:"+966 5XX XXX XXXX",mobilePrefix:["5"]},
  AR:{format:"+54 9XX XXXX-XXXX"},
  EG:{format:"+20 1XX XXX XXXX",mobilePrefix:["1"]},
  NG:{format:"+234 8XX XXX XXXX",mobilePrefix:["7","8","9"]},
  ID:{format:"+62 8XX-XXXX-XXXX",mobilePrefix:["8"]},
  ZA:{format:"+27 8X XXX XXXX",mobilePrefix:["6","7","8"]}
};

const countries = [
  {name:"美国",code:"US"},{name:"英国",code:"UK"},{name:"法国",code:"FR"},{name:"德国",code:"DE"},
  {name:"中国",code:"CN"},{name:"中国台湾",code:"TW"},{name:"中国香港",code:"HK"},{name:"日本",code:"JP"},
  {name:"印度",code:"IN"},{name:"澳大利亚",code:"AU"},{name:"巴西",code:"BR"},{name:"加拿大",code:"CA"},
  {name:"俄罗斯",code:"RU"},{name:"南非",code:"ZA"},{name:"墨西哥",code:"MX"},{name:"韩国",code:"KR"},
  {name:"意大利",code:"IT"},{name:"西班牙",code:"ES"},{name:"土耳其",code:"TR"},{name:"沙特阿拉伯",code:"SA"},
  {name:"阿根廷",code:"AR"},{name:"埃及",code:"EG"},{name:"尼日利亚",code:"NG"},{name:"印度尼西亚",code:"ID"}
];

const countryNames = Object.fromEntries(countries.map(c => [c.code,c.name]));
const corsHeaders = {
  "Access-Control-Allow-Origin":"*",
  "Access-Control-Allow-Methods":"GET, HEAD, OPTIONS",
  "Access-Control-Allow-Headers":"Content-Type"
};

const sleep = ms => new Promise(resolve => setTimeout(resolve,ms));
const pick = arr => arr[Math.floor(Math.random()*arr.length)];

function getRandomLocation(country) {
  const base = pick(countryCoordinates[country]);
  return {
    lat: base.lat + (Math.random()-0.5)*0.1,
    lng: base.lng + (Math.random()-0.5)*0.1
  };
}
function getRandomName(country) {
  const names = namesByCountry[country] || namesByCountry.US;
  return `${pick(names.first)} ${pick(names.last)}`;
}
function getRandomPhoneNumber(country) {
  const cfg = phoneFormats[country] || phoneFormats.US;
  let phone = cfg.format;
  if (cfg.areaCodeRanges) {
    const [min,max] = pick(cfg.areaCodeRanges);
    const area = Math.floor(min+Math.random()*(max-min+1));
    phone = phone.replace("XXX",String(area));
  } else if (cfg.mobilePrefix) {
    const prefix = pick(cfg.mobilePrefix);
    if (prefix.length===2) phone = phone.replace("XX",prefix);
    else phone = phone.replace("X",prefix);
  }
  return phone.replace(/X/g,()=>Math.floor(Math.random()*10));
}
function json(data,status=200) {
  return new Response(JSON.stringify(data),{
    status,
    headers:{"Content-Type":"application/json; charset=utf-8",...corsHeaders}
  });
}
function clean(value) {
  return String(value || "").replace(/\s+/g," ").trim();
}

async function reverseGeocode(location, country) {
  const endpoint = new URL("https://nominatim.openstreetmap.org/reverse");
  endpoint.searchParams.set("format","jsonv2");
  endpoint.searchParams.set("lat",String(location.lat));
  endpoint.searchParams.set("lon",String(location.lng));
  endpoint.searchParams.set("zoom","18");
  endpoint.searchParams.set("addressdetails","1");

  const response = await fetch(endpoint.toString(),{
    headers:{
      "User-Agent":"RandomAddressGenerator/2.0 (Cloudflare Worker; contact:horsedrawn@gmail.com)",
      "Accept":"application/json"
    }
  });

  if (!response.ok) {
    const error = new Error(`Nominatim HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  const data = await response.json();
  if (!data || !data.address) throw new Error("Nominatim 未返回地址数据");

  const a = data.address;
  const road = clean(a.road || a.residential || a.pedestrian || a.footway || a.street);
  const house = clean(a.house_number);
  // 城市字段只接受 city/town/village/municipality；
  // 不用 county、state 或 region 冒充 city。
  const city = clean(a.city || a.town || a.village || a.municipality);
  const postcode = clean(a.postcode);
  const state = clean(a.state || a.region);
  const countryLabel = clean(a.country) || countryNames[country] || country;

  // 严格要求：门牌号 + 道路 + 城市缺一不可。
  // 缺少任一字段就丢弃该坐标，由上层逻辑重新抽取。
  if (!house || !road || !city) {
    throw new Error("该坐标缺少门牌号、道路或城市信息，已丢弃并重新抽取");
  }

  const address = [house,road,city,postcode,countryLabel].filter(Boolean).join(", ");
  return {
    address,
    shortAddress:[house,road].join(" "),
    coordinates:location,
    addressDetails:{
      houseNumber:house || null,
      road:road || null,
      city:city || null,
      state:state || null,
      postcode:postcode || null,
      country:countryLabel
    }
  };
}

async function handleApiRequest(request) {
  if (request.method==="OPTIONS") return new Response(null,{status:204,headers:corsHeaders});
  if (request.method!=="GET") return json({error:"Method not allowed"},405);

  const url = new URL(request.url);
  const country = (url.searchParams.get("country") || "US").toUpperCase();
  if (!countryCoordinates[country]) return json({error:"不支持的国家或地区代码"},400);

  // 最多尝试 3 个随机坐标；请求间隔约 1.1 秒，降低触发公共服务限流的风险。
  // 公共 Nominatim 的限速政策是针对整个应用/服务，不是每个 Worker 请求单独计算。
  let lastError = null;
  for (let attempt=0;attempt<3;attempt++) {
    try {
      if (attempt>0) await sleep(1100);
      const location = getRandomLocation(country);
      const geo = await reverseGeocode(location,country);
      return json({
        name:getRandomName(country),
        gender:Math.random()>0.5?"Male":"Female",
        phone:getRandomPhoneNumber(country),
        address:geo.address,
        shortAddress:geo.shortAddress,
        coordinates:geo.coordinates,
        addressDetails:geo.addressDetails,
        countryCode:country
      });
    } catch (error) {
      lastError = error;
      // 429/403 通常意味着限流或策略拒绝，不应继续密集重试。
      if (error.status===429 || error.status===403) break;
    }
  }
  return json({
    error:"暂时无法获取地址。地图服务可能超时、限流，或所选坐标附近缺少详细地址。",
    detail:lastError?.message || "Unknown error"
  },502);
}

const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#f5f2e9">
<title>随机地址生成器</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Noto+Serif+SC:wght@400;500;600;700&display=swap');
:root{
  --paper:#f5f2e9;--paper-deep:#eeeadd;--card:#faf8f1;--ink:#30382e;
  --muted:#858575;--green:#455b45;--green-2:#65775c;--line:#dedbcf;
  --soft-green:#e8ebdf;--danger:#a65d50;--shadow:0 12px 35px rgba(58,62,45,.055);
}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font-family:'DM Sans','Noto Serif SC',sans-serif;min-height:100vh}
button,input,select{font:inherit}
button{cursor:pointer}
a{color:inherit}
.shell{max-width:1240px;margin:auto;padding:0 34px}
.topbar{height:76px;border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between}
.brand{display:flex;align-items:center;gap:12px;text-decoration:none}
.brand-mark{width:36px;height:36px;border:1px solid #aeb59f;border-radius:50%;display:grid;place-items:center;color:var(--green);flex-shrink:0}.brand-mark svg{width:21px;height:21px;display:block}
.brand-name{font-family:'Noto Serif SC',serif;font-size:20px;letter-spacing:3px;font-weight:600}
.brand-sub{font-size:10px;color:var(--muted);letter-spacing:2px;margin-top:2px}
.nav-right{display:flex;align-items:center;gap:22px;color:var(--muted);font-size:13px}
.nav-right a{text-decoration:none}
.nav-right a:hover{color:var(--green)}
.hero{padding:48px 0 34px}
.eyebrow{font-size:11px;letter-spacing:2px;color:var(--green-2);text-transform:uppercase;margin-bottom:15px}
h1{font-family:'Noto Serif SC',serif;font-size:clamp(29px,4vw,43px);font-weight:500;letter-spacing:2px;margin:0;line-height:1.45}
.hero-desc{color:var(--muted);font-size:13px;margin:13px 0 0;letter-spacing:.3px}
.main-grid{display:grid;grid-template-columns:minmax(0,1.02fr) minmax(0,.98fr);gap:22px;align-items:start}
.panel{background:rgba(250,248,241,.82);border:1px solid var(--line);border-radius:5px;box-shadow:var(--shadow)}
.panel-pad{padding:27px}
.panel-heading{display:flex;align-items:center;justify-content:space-between;margin-bottom:22px}
.section-title{font-family:'Noto Serif SC',serif;font-size:19px;font-weight:600;letter-spacing:1px;margin:0}
.section-index{font-size:10px;color:#a2a18e;letter-spacing:1px;margin-right:10px;font-family:'DM Sans',sans-serif}
.mini-note{font-size:11px;color:var(--muted)}
.form-row{display:flex;align-items:center;gap:12px;margin-bottom:16px}
.field-label{font-size:12px;color:var(--muted);width:76px;flex-shrink:0}
select{appearance:none;background:var(--paper);border:1px solid var(--line);border-radius:3px;padding:12px 38px 12px 13px;color:var(--ink);width:100%;outline:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2365775c' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 13px center}
select:focus{border-color:var(--green-2)}
.primary-btn{border:1px solid var(--green);background:var(--green);color:#fff;border-radius:3px;padding:12px 19px;font-size:13px;letter-spacing:1px;transition:.2s;white-space:nowrap}
.primary-btn:hover{background:#354a36;transform:translateY(-1px)}
.primary-btn:disabled{opacity:.55;cursor:wait;transform:none}
.outline-btn{border:1px solid var(--line);background:transparent;color:var(--green);border-radius:3px;padding:10px 14px;font-size:12px;transition:.2s}
.outline-btn:hover{background:var(--soft-green);border-color:#b9c1ae}
.info-list{display:grid;gap:10px}
.info-item{display:grid;grid-template-columns:78px minmax(0,1fr) auto;align-items:center;gap:10px;padding:15px 14px;background:#f2f0e7;border:1px solid transparent;border-radius:3px;min-height:57px;cursor:pointer;transition:.18s}
.info-item:hover{border-color:#cbd1c0;background:#eeefe5}
.info-label{font-size:12px;color:var(--green-2);letter-spacing:1px}
.info-value{font-size:14px;overflow-wrap:anywhere;line-height:1.55}
.copy-hint{font-size:10px;color:#aaa995;opacity:0;transition:.2s}
.info-item:hover .copy-hint{opacity:1}
.action-row{display:flex;gap:10px;margin-top:18px}
.action-row .primary-btn{flex:1}
.status{font-size:12px;color:var(--muted);min-height:19px;margin-top:13px;line-height:1.5}
.status.error{color:var(--danger)}
.map-wrap{background:#eeece3;border:1px solid var(--line);padding:8px;border-radius:3px}
.map-frame{width:100%;height:390px;border:0;display:block;background:#e8e7df}
.map-placeholder{height:390px;display:grid;place-items:center;text-align:center;color:var(--muted);font-size:13px;padding:25px}
.saved-panel{margin-top:22px}
.saved-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:19px}
.table-wrap{overflow:auto}
table{width:100%;border-collapse:collapse;min-width:690px;font-size:12px}
th{text-align:left;font-weight:500;color:var(--green);background:#eeece2;padding:13px 12px;letter-spacing:.5px}
td{padding:13px 12px;border-bottom:1px solid var(--line);color:#505548;line-height:1.5}
tbody tr:hover{background:#f4f2e9}
.delete-btn{border:0;background:transparent;color:var(--danger);font-size:12px;padding:4px 6px}
.delete-btn:hover{text-decoration:underline}
.empty{padding:28px;text-align:center;color:#a09f90;font-size:12px}
.footer{padding:32px 0 38px;text-align:center;color:#a09f90;font-size:11px;letter-spacing:1px}
.toast{position:fixed;left:50%;bottom:25px;transform:translate(-50%,15px);background:#3f5540;color:#fff;padding:11px 18px;border-radius:3px;font-size:12px;opacity:0;pointer-events:none;transition:.25s;z-index:10}
.toast.show{opacity:1;transform:translate(-50%,0)}
.loading{display:inline-block;width:12px;height:12px;border:1.5px solid rgba(255,255,255,.4);border-top-color:#fff;border-radius:50%;animation:spin .7s linear infinite;vertical-align:-2px;margin-right:7px}
@keyframes spin{to{transform:rotate(360deg)}}
@media(max-width:800px){.shell{padding:0 18px}.hero{padding:34px 0 25px}.main-grid{grid-template-columns:1fr}.panel-pad{padding:21px}.map-frame,.map-placeholder{height:320px}.nav-right{gap:12px}.brand-name{font-size:17px}}
@media(max-width:480px){.topbar{height:65px}.nav-right a:first-child{display:none}.brand-name{letter-spacing:1px}.hero-desc{line-height:1.7}.form-row{align-items:flex-start;flex-direction:column;gap:7px}.field-label{width:auto}.action-row{flex-direction:column}.action-row button{width:100%}.info-item{grid-template-columns:63px minmax(0,1fr) auto;padding:13px 10px}.info-value{font-size:13px}}
</style>
</head>
<body>
<div class="shell">
  <header class="topbar">
    <a class="brand" href="/">
      <div class="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" role="img" focusable="false">
          <path d="M19 10.2c0 5.1-7 11.1-7 11.1S5 15.3 5 10.2a7 7 0 1 1 14 0Z"
                fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="12" cy="10" r="2.35" fill="none" stroke="currentColor" stroke-width="1.55"/>
        </svg>
      </div>
      <div><div class="brand-name">随机地址</div><div class="brand-sub">ADDRESS GENERATOR</div></div>
    </a>
    <nav class="nav-right"><a href="https://github.com/hamiltionlancaster/random_address" target="_blank" rel="noopener">GitHub ↗</a><span>REAL PLACES · RANDOM PROFILES</span></nav>
  </header>

  <section class="hero">
    <div class="eyebrow">— ADDRESS COLLECTION / 地址生成工具</div>
    <h1>众里寻他千百度。<br>蓦然回首，那人却在，灯火阑珊处。</h1>
    <p class="hero-desc">基于 OpenStreetMap 地理数据，筛选包含门牌号、道路与城市的真实地址。</p>
  </section>

  <main>
    <div class="main-grid">
      <section class="panel panel-pad">
        <div class="panel-heading">
          <h2 class="section-title"><span class="section-index">01</span>生成资料</h2>
          <span class="mini-note">随机模拟信息</span>
        </div>
        <div class="form-row">
          <label class="field-label" for="country">国家 / 地区</label>
          <select id="country"></select>
        </div>
        <div class="info-list">
          <div class="info-item" data-copy="name"><span class="info-label">姓　名</span><span class="info-value" id="name">—</span><span class="copy-hint">复制</span></div>
          <div class="info-item" data-copy="gender"><span class="info-label">性　别</span><span class="info-value" id="gender">—</span><span class="copy-hint">复制</span></div>
          <div class="info-item" data-copy="phone"><span class="info-label">电　话</span><span class="info-value" id="phone">—</span><span class="copy-hint">复制</span></div>
          <div class="info-item" data-copy="address"><span class="info-label">地　址</span><span class="info-value" id="address">选择国家后生成</span><span class="copy-hint">复制</span></div>
        </div>
        <div class="action-row">
          <button class="primary-btn" id="generateBtn" type="button">↻　生成新地址</button>
          <button class="outline-btn" id="saveBtn" type="button">＋ 保存资料</button>
        </div>
        <div class="status" id="status" aria-live="polite">点击生成按钮，获取一组新的随机资料。</div>
      </section>

      <section class="panel panel-pad">
        <div class="panel-heading">
          <h2 class="section-title"><span class="section-index">02</span>地图位置</h2>
          <span class="mini-note" id="mapCaption">等待地址生成</span>
        </div>
        <div class="map-wrap" id="mapWrap">
          <div class="map-placeholder">地图将在生成地址后显示</div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:13px;gap:12px">
          <span class="mini-note" id="coordinateText">坐标：—</span>
          <button class="outline-btn" id="openMapBtn" type="button" disabled>在 Google 地图打开 ↗</button>
        </div>
      </section>
    </div>

    <section class="panel panel-pad saved-panel">
      <div class="saved-head">
        <h2 class="section-title"><span class="section-index">03</span>已保存的资料</h2>
        <span class="mini-note" id="savedCount">0 条记录</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>姓名</th><th>性别</th><th>电话号码</th><th>地址</th><th>备注</th><th>操作</th></tr></thead>
          <tbody id="savedBody"></tbody>
        </table>
        <div class="empty" id="emptyState">还没有保存的资料</div>
      </div>
    </section>
  </main>
  <footer class="footer">ADDRESS GENERATOR　·　POWERED BY OPENSTREETMAP</footer>
</div>
<div class="toast" id="toast">已复制</div>

<script>
const countries = ${JSON.stringify(countries)};
let currentData = null;
let toastTimer = null;

const $ = id => document.getElementById(id);
function showToast(message) {
  const el=$("toast"); el.textContent=message; el.classList.add("show");
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove("show"),1800);
}
function setStatus(message,isError=false) {
  $("status").textContent=message;
  $("status").classList.toggle("error",isError);
}
function initCountries() {
  $("country").innerHTML=countries.map(c=>\`<option value="\${c.code}">\${c.name}</option>\`).join("");
  $("country").value="US";
}
async function generateAddress() {
  const btn=$("generateBtn");
  const country=$("country").value;
  btn.disabled=true; btn.innerHTML='<span class="loading"></span>正在获取地址';
  setStatus("正在连接 OpenStreetMap 获取真实地图地址，请稍候……");
  try {
    const apiUrl=new URL("/api",window.location.origin);
    apiUrl.searchParams.set("country",country);
    const response=await fetch(apiUrl.toString(),{headers:{Accept:"application/json"}});
    const data=await response.json();
    if(!response.ok || data.error) throw new Error(data.error || \`请求失败（HTTP \${response.status}）\`);
    currentData=data;
    $("name").textContent=data.name || "—";
    $("gender").textContent=data.gender || "—";
    $("phone").textContent=data.phone || "—";
    $("address").textContent=data.address || "—";
    $("mapCaption").textContent=countries.find(c=>c.code===country)?.name || country;
    $("coordinateText").textContent=\`坐标：\${data.coordinates.lat.toFixed(5)}, \${data.coordinates.lng.toFixed(5)}\`;
    const q=encodeURIComponent(\`\${data.coordinates.lat},\${data.coordinates.lng}\`);
    $("mapWrap").innerHTML=\`<iframe class="map-frame" title="地图位置" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=\${q}&z=16&output=embed"></iframe>\`;
    $("openMapBtn").disabled=false;
    setStatus("地址生成成功。点击任意资料字段即可复制。");
  } catch(error) {
    console.error(error);
    setStatus(error.message || "获取地址失败，请稍后重试。",true);
  } finally {
    btn.disabled=false; btn.textContent="↻　生成新地址";
  }
}
async function copyText(value) {
  if(!value || value==="—") return;
  try {
    await navigator.clipboard.writeText(value);
    showToast("已复制到剪贴板");
  } catch {
    const input=document.createElement("textarea");
    input.value=value; document.body.appendChild(input); input.select();
    document.execCommand("copy"); input.remove(); showToast("已复制");
  }
}
function getSaved() {
  try { return JSON.parse(localStorage.getItem("savedAddresses") || "[]"); }
  catch { return []; }
}
function saveAddress() {
  if(!currentData) { showToast("请先生成地址"); return; }
  const note=prompt("请输入备注（可以留空）");
  if(note===null) return;
  const records=getSaved();
  records.unshift({...currentData,note,createdAt:Date.now()});
  localStorage.setItem("savedAddresses",JSON.stringify(records));
  renderSaved();
  showToast("资料已保存");
}
function renderSaved() {
  const records=getSaved();
  $("savedCount").textContent=\`\${records.length} 条记录\`;
  $("emptyState").style.display=records.length?"none":"block";
  $("savedBody").innerHTML=records.map((item,index)=>\`
    <tr>
      <td>\${escapeHtml(item.name)}</td>
      <td>\${escapeHtml(item.gender)}</td>
      <td>\${escapeHtml(item.phone)}</td>
      <td>\${escapeHtml(item.address)}</td>
      <td>\${escapeHtml(item.note || "—")}</td>
      <td><button class="delete-btn" data-delete="\${index}">删除</button></td>
    </tr>\`).join("");
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
$("generateBtn").addEventListener("click",generateAddress);
$("saveBtn").addEventListener("click",saveAddress);
$("country").addEventListener("change",generateAddress);
$("openMapBtn").addEventListener("click",()=>{
  if(!currentData?.coordinates) return;
  const {lat,lng}=currentData.coordinates;
  window.open(\`https://www.google.com/maps?q=\${lat},\${lng}\`,"_blank","noopener");
});
document.querySelectorAll("[data-copy]").forEach(el=>{
  el.addEventListener("click",()=>copyText($(el.dataset.copy).textContent));
});
$("savedBody").addEventListener("click",event=>{
  const button=event.target.closest("[data-delete]");
  if(!button) return;
  const index=Number(button.dataset.delete);
  if(!confirm("确定删除这条记录吗？")) return;
  const records=getSaved(); records.splice(index,1);
  localStorage.setItem("savedAddresses",JSON.stringify(records));
  renderSaved(); showToast("已删除");
});
initCountries();
renderSaved();
generateAddress();
</script>
</body>
</html>`;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, {status:204,headers:corsHeaders});
    }
    if (url.pathname === "/api") {
      return handleApiRequest(request);
    }
    if (url.pathname === "/favicon.ico") {
      return new Response(null,{status:204});
    }
    return new Response(html,{
      headers:{
        "Content-Type":"text/html; charset=UTF-8",
        "Cache-Control":"no-store",
        ...corsHeaders
      }
    });
  }
};
