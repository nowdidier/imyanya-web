import { getRwandaCoords } from "./rwandaDistricts";

// Sovereign countries & territories mapped to their national capital coordinates (WGS84).
// Ordered with multi-word / unambiguous names before short uppercase acronyms where appropriate.
export const COUNTRY_CAPITALS = [
  { country: "Rwanda", capital: "Kigali", lat: -1.9441, lng: 30.0619, aliases: ["rwanda", "republic of rwanda"] },
  { country: "Afghanistan", capital: "Kabul", lat: 34.5553, lng: 69.2075, aliases: ["afghanistan"] },
  { country: "Albania", capital: "Tirana", lat: 41.3275, lng: 19.8187, aliases: ["albania"] },
  { country: "Algeria", capital: "Algiers", lat: 36.7538, lng: 3.0588, aliases: ["algeria"] },
  { country: "Andorra", capital: "Andorra la Vella", lat: 42.5063, lng: 1.5218, aliases: ["andorra"] },
  { country: "Angola", capital: "Luanda", lat: -8.839, lng: 13.2894, aliases: ["angola"] },
  { country: "Antigua and Barbuda", capital: "Saint John's", lat: 17.1274, lng: -61.8468, aliases: ["antigua and barbuda"] },
  { country: "Argentina", capital: "Buenos Aires", lat: -34.6037, lng: -58.3816, aliases: ["argentina"] },
  { country: "Armenia", capital: "Yerevan", lat: 40.1792, lng: 44.4991, aliases: ["armenia"] },
  { country: "Australia", capital: "Canberra", lat: -35.2809, lng: 149.13, aliases: ["australia"] },
  { country: "Austria", capital: "Vienna", lat: 48.2082, lng: 16.3738, aliases: ["austria", "vienna"] },
  { country: "Azerbaijan", capital: "Baku", lat: 40.4093, lng: 49.8671, aliases: ["azerbaijan"] },
  { country: "Bahamas", capital: "Nassau", lat: 25.0443, lng: -77.3504, aliases: ["bahamas", "the bahamas"] },
  { country: "Bahrain", capital: "Manama", lat: 26.2285, lng: 50.586, aliases: ["bahrain"] },
  { country: "Bangladesh", capital: "Dhaka", lat: 23.8103, lng: 90.4125, aliases: ["bangladesh"] },
  { country: "Barbados", capital: "Bridgetown", lat: 13.0969, lng: -59.6145, aliases: ["barbados"] },
  { country: "Belarus", capital: "Minsk", lat: 53.9006, lng: 27.559, aliases: ["belarus"] },
  { country: "Belgium", capital: "Brussels", lat: 50.8503, lng: 4.3517, aliases: ["belgium", "brussels", "european union"] },
  { country: "Belize", capital: "Belmopan", lat: 17.251, lng: -88.759, aliases: ["belize"] },
  { country: "Benin", capital: "Porto-Novo", lat: 6.4969, lng: 2.6289, aliases: ["benin"] },
  { country: "Bhutan", capital: "Thimphu", lat: 27.4728, lng: 89.639, aliases: ["bhutan"] },
  { country: "Bolivia", capital: "Sucre", lat: -19.0196, lng: -65.2619, aliases: ["bolivia"] },
  { country: "Bosnia and Herzegovina", capital: "Sarajevo", lat: 43.8563, lng: 18.4131, aliases: ["bosnia and herzegovina", "bosnia"] },
  { country: "Botswana", capital: "Gaborone", lat: -24.6282, lng: 25.9231, aliases: ["botswana"] },
  { country: "Brazil", capital: "Brasília", lat: -15.7975, lng: -47.8919, aliases: ["brazil", "brasil"] },
  { country: "Brunei", capital: "Bandar Seri Begawan", lat: 4.9031, lng: 114.9398, aliases: ["brunei", "brunei darussalam"] },
  { country: "Bulgaria", capital: "Sofia", lat: 42.6977, lng: 23.3219, aliases: ["bulgaria"] },
  { country: "Burkina Faso", capital: "Ouagadougou", lat: 12.3714, lng: -1.5197, aliases: ["burkina faso"] },
  { country: "Burundi", capital: "Gitega", lat: -3.4271, lng: 29.9246, aliases: ["burundi", "bujumbura", "gitega"] },
  { country: "Cabo Verde", capital: "Praia", lat: 14.933, lng: -23.5133, aliases: ["cabo verde", "cape verde"] },
  { country: "Cambodia", capital: "Phnom Penh", lat: 11.5564, lng: 104.9282, aliases: ["cambodia"] },
  { country: "Cameroon", capital: "Yaoundé", lat: 3.848, lng: 11.5021, aliases: ["cameroon", "cameroun"] },
  { country: "Canada", capital: "Ottawa", lat: 45.4215, lng: -75.6972, aliases: ["canada"] },
  { country: "Central African Republic", capital: "Bangui", lat: 4.3947, lng: 18.5582, aliases: ["central african republic"] },
  { country: "Chad", capital: "N'Djamena", lat: 12.1348, lng: 15.0557, aliases: ["chad"] },
  { country: "Chile", capital: "Santiago", lat: -33.4489, lng: -70.6693, aliases: ["chile"] },
  { country: "China", capital: "Beijing", lat: 39.9042, lng: 116.4074, aliases: ["china", "people's republic of china", "beijing"] },
  { country: "Colombia", capital: "Bogotá", lat: 4.711, lng: -74.0721, aliases: ["colombia"] },
  { country: "Comoros", capital: "Moroni", lat: -11.7172, lng: 43.2473, aliases: ["comoros"] },
  {
    country: "Democratic Republic of the Congo",
    capital: "Kinshasa",
    lat: -4.4419,
    lng: 15.2663,
    aliases: ["democratic republic of the congo", "dr congo", "kinshasa"],
    upperAliases: ["DRC"],
  },
  {
    country: "Republic of the Congo",
    capital: "Brazzaville",
    lat: -4.2634,
    lng: 15.2429,
    aliases: ["republic of the congo", "congo-brazzaville", "brazzaville"],
  },
  { country: "Costa Rica", capital: "San José", lat: 9.9281, lng: -84.0907, aliases: ["costa rica"] },
  { country: "Côte d'Ivoire", capital: "Yamoussoukro", lat: 6.8276, lng: -5.2893, aliases: ["cote d'ivoire", "ivory coast"] },
  { country: "Croatia", capital: "Zagreb", lat: 45.815, lng: 15.9819, aliases: ["croatia"] },
  { country: "Cuba", capital: "Havana", lat: 23.1136, lng: -82.3666, aliases: ["cuba"] },
  { country: "Cyprus", capital: "Nicosia", lat: 35.1856, lng: 33.3823, aliases: ["cyprus"] },
  { country: "Czechia", capital: "Prague", lat: 50.0755, lng: 14.4378, aliases: ["czech republic", "czechia", "prague"] },
  { country: "Denmark", capital: "Copenhagen", lat: 55.6761, lng: 12.5683, aliases: ["denmark", "copenhagen"] },
  { country: "Djibouti", capital: "Djibouti", lat: 11.5721, lng: 43.1456, aliases: ["djibouti"] },
  { country: "Dominica", capital: "Roseau", lat: 15.3092, lng: -61.3794, aliases: ["dominica"] },
  { country: "Dominican Republic", capital: "Santo Domingo", lat: 18.4861, lng: -69.9312, aliases: ["dominican republic"] },
  { country: "Ecuador", capital: "Quito", lat: -0.1807, lng: -78.4678, aliases: ["ecuador"] },
  { country: "Egypt", capital: "Cairo", lat: 30.0444, lng: 31.2357, aliases: ["egypt", "cairo"] },
  { country: "El Salvador", capital: "San Salvador", lat: 13.6929, lng: -89.2182, aliases: ["el salvador"] },
  { country: "Equatorial Guinea", capital: "Malabo", lat: 3.7504, lng: 8.7371, aliases: ["equatorial guinea"] },
  { country: "Eritrea", capital: "Asmara", lat: 15.3229, lng: 38.9251, aliases: ["eritrea"] },
  { country: "Estonia", capital: "Tallinn", lat: 59.437, lng: 24.7536, aliases: ["estonia"] },
  { country: "Eswatini", capital: "Mbabane", lat: -26.3054, lng: 31.1367, aliases: ["eswatini", "swaziland"] },
  { country: "Ethiopia", capital: "Addis Ababa", lat: 9.032, lng: 38.7469, aliases: ["ethiopia", "addis ababa", "african union"] },
  { country: "Fiji", capital: "Suva", lat: -18.1416, lng: 178.4419, aliases: ["fiji"] },
  { country: "Finland", capital: "Helsinki", lat: 60.1699, lng: 24.9384, aliases: ["finland", "helsinki"] },
  { country: "France", capital: "Paris", lat: 48.8566, lng: 2.3522, aliases: ["france", "paris"] },
  { country: "Gabon", capital: "Libreville", lat: 0.4162, lng: 9.4673, aliases: ["gabon"] },
  { country: "Gambia", capital: "Banjul", lat: 13.4549, lng: -16.579, aliases: ["gambia", "the gambia"] },
  { country: "Georgia", capital: "Tbilisi", lat: 41.7151, lng: 44.8271, aliases: ["georgia"] },
  { country: "Germany", capital: "Berlin", lat: 52.52, lng: 13.405, aliases: ["germany", "deutschland", "berlin"] },
  { country: "Ghana", capital: "Accra", lat: 5.6037, lng: -0.187, aliases: ["ghana", "accra"] },
  { country: "Greece", capital: "Athens", lat: 37.9838, lng: 23.7275, aliases: ["greece", "athens"] },
  { country: "Grenada", capital: "Saint George's", lat: 12.0561, lng: -61.7488, aliases: ["grenada"] },
  { country: "Guatemala", capital: "Guatemala City", lat: 14.6349, lng: -90.5069, aliases: ["guatemala"] },
  { country: "Guinea", capital: "Conakry", lat: 9.6412, lng: -13.5784, aliases: ["guinea"] },
  { country: "Guinea-Bissau", capital: "Bissau", lat: 11.8817, lng: -15.6178, aliases: ["guinea-bissau", "guinea bissau"] },
  { country: "Guyana", capital: "Georgetown", lat: 6.8013, lng: -58.1551, aliases: ["guyana"] },
  { country: "Haiti", capital: "Port-au-Prince", lat: 18.5944, lng: -72.3074, aliases: ["haiti"] },
  { country: "Honduras", capital: "Tegucigalpa", lat: 14.0723, lng: -87.1921, aliases: ["honduras"] },
  { country: "Hungary", capital: "Budapest", lat: 47.4979, lng: 19.0402, aliases: ["hungary", "budapest", "stipendium hungaricum"] },
  { country: "Iceland", capital: "Reykjavik", lat: 64.1466, lng: -21.9426, aliases: ["iceland"] },
  { country: "India", capital: "New Delhi", lat: 28.6139, lng: 77.209, aliases: ["india", "new delhi"] },
  { country: "Indonesia", capital: "Jakarta", lat: -6.2088, lng: 106.8456, aliases: ["indonesia", "jakarta"] },
  { country: "Iran", capital: "Tehran", lat: 35.6892, lng: 51.389, aliases: ["iran"] },
  { country: "Iraq", capital: "Baghdad", lat: 33.3152, lng: 44.3661, aliases: ["iraq"] },
  { country: "Ireland", capital: "Dublin", lat: 53.3498, lng: -6.2603, aliases: ["ireland", "dublin"] },
  { country: "Israel", capital: "Jerusalem", lat: 31.7683, lng: 35.2137, aliases: ["israel"] },
  { country: "Italy", capital: "Rome", lat: 41.9028, lng: 12.4964, aliases: ["italy", "italia", "rome"] },
  { country: "Jamaica", capital: "Kingston", lat: 18.0179, lng: -76.8099, aliases: ["jamaica"] },
  { country: "Japan", capital: "Tokyo", lat: 35.6762, lng: 139.6503, aliases: ["japan", "tokyo"] },
  { country: "Jordan", capital: "Amman", lat: 31.9454, lng: 35.9284, aliases: ["jordan"] },
  { country: "Kazakhstan", capital: "Astana", lat: 51.1694, lng: 71.4491, aliases: ["kazakhstan"] },
  { country: "Kenya", capital: "Nairobi", lat: -1.2864, lng: 36.8172, aliases: ["kenya", "nairobi"] },
  { country: "Kiribati", capital: "Tarawa", lat: 1.3382, lng: 173.0176, aliases: ["kiribati"] },
  { country: "Kuwait", capital: "Kuwait City", lat: 29.3759, lng: 47.9774, aliases: ["kuwait"] },
  { country: "Kyrgyzstan", capital: "Bishkek", lat: 42.8746, lng: 74.5698, aliases: ["kyrgyzstan"] },
  { country: "Laos", capital: "Vientiane", lat: 17.9757, lng: 102.6331, aliases: ["laos", "lao pdr"] },
  { country: "Latvia", capital: "Riga", lat: 56.9496, lng: 24.1052, aliases: ["latvia"] },
  { country: "Lebanon", capital: "Beirut", lat: 33.8938, lng: 35.5018, aliases: ["lebanon"] },
  { country: "Lesotho", capital: "Maseru", lat: -29.3167, lng: 27.4833, aliases: ["lesotho"] },
  { country: "Liberia", capital: "Monrovia", lat: 6.3156, lng: -10.8074, aliases: ["liberia"] },
  { country: "Libya", capital: "Tripoli", lat: 32.8872, lng: 13.1913, aliases: ["libya"] },
  { country: "Liechtenstein", capital: "Vaduz", lat: 47.141, lng: 9.5209, aliases: ["liechtenstein"] },
  { country: "Lithuania", capital: "Vilnius", lat: 54.6872, lng: 25.2797, aliases: ["lithuania"] },
  { country: "Luxembourg", capital: "Luxembourg", lat: 49.6116, lng: 6.1319, aliases: ["luxembourg"] },
  { country: "Madagascar", capital: "Antananarivo", lat: -18.8792, lng: 47.5079, aliases: ["madagascar"] },
  { country: "Malawi", capital: "Lilongwe", lat: -13.9626, lng: 33.7741, aliases: ["malawi"] },
  { country: "Malaysia", capital: "Kuala Lumpur", lat: 3.139, lng: 101.6869, aliases: ["malaysia", "kuala lumpur"] },
  { country: "Maldives", capital: "Malé", lat: 4.1755, lng: 73.5093, aliases: ["maldives"] },
  { country: "Mali", capital: "Bamako", lat: 12.6392, lng: -8.0029, aliases: ["mali"] },
  { country: "Malta", capital: "Valletta", lat: 35.8989, lng: 14.5146, aliases: ["malta"] },
  { country: "Marshall Islands", capital: "Majuro", lat: 7.1164, lng: 171.1858, aliases: ["marshall islands"] },
  { country: "Mauritania", capital: "Nouakchott", lat: 18.0735, lng: -15.9582, aliases: ["mauritania"] },
  { country: "Mauritius", capital: "Port Louis", lat: -20.1609, lng: 57.5012, aliases: ["mauritius"] },
  { country: "Mexico", capital: "Mexico City", lat: 19.4326, lng: -99.1332, aliases: ["mexico"] },
  { country: "Micronesia", capital: "Palikir", lat: 6.9147, lng: 158.161, aliases: ["micronesia"] },
  { country: "Moldova", capital: "Chisinau", lat: 47.0105, lng: 28.8638, aliases: ["moldova"] },
  { country: "Monaco", capital: "Monaco", lat: 43.7384, lng: 7.4246, aliases: ["monaco"] },
  { country: "Mongolia", capital: "Ulaanbaatar", lat: 47.8864, lng: 106.9057, aliases: ["mongolia"] },
  { country: "Montenegro", capital: "Podgorica", lat: 42.4304, lng: 19.2594, aliases: ["montenegro"] },
  { country: "Morocco", capital: "Rabat", lat: 34.0209, lng: -6.8416, aliases: ["morocco", "rabat"] },
  { country: "Mozambique", capital: "Maputo", lat: -25.9692, lng: 32.5732, aliases: ["mozambique"] },
  { country: "Myanmar", capital: "Naypyidaw", lat: 19.7633, lng: 96.0785, aliases: ["myanmar", "burma"] },
  { country: "Namibia", capital: "Windhoek", lat: -22.5609, lng: 17.0658, aliases: ["namibia"] },
  { country: "Nauru", capital: "Yaren", lat: -0.5477, lng: 166.9209, aliases: ["nauru"] },
  { country: "Nepal", capital: "Kathmandu", lat: 27.7172, lng: 85.324, aliases: ["nepal"] },
  { country: "Netherlands", capital: "Amsterdam", lat: 52.3676, lng: 4.9041, aliases: ["netherlands", "the netherlands", "holland", "amsterdam"] },
  { country: "New Zealand", capital: "Wellington", lat: -41.2865, lng: 174.7762, aliases: ["new zealand"] },
  { country: "Nicaragua", capital: "Managua", lat: 12.1149, lng: -86.2362, aliases: ["nicaragua"] },
  { country: "Niger", capital: "Niamey", lat: 13.5116, lng: 2.1254, aliases: ["niger"] },
  { country: "Nigeria", capital: "Abuja", lat: 9.0765, lng: 7.3986, aliases: ["nigeria", "abuja"] },
  { country: "North Korea", capital: "Pyongyang", lat: 39.0392, lng: 125.7625, aliases: ["north korea"] },
  { country: "North Macedonia", capital: "Skopje", lat: 41.9981, lng: 21.4254, aliases: ["north macedonia"] },
  { country: "Norway", capital: "Oslo", lat: 59.9139, lng: 10.7522, aliases: ["norway", "oslo"] },
  { country: "Oman", capital: "Muscat", lat: 23.588, lng: 58.3829, aliases: ["oman"] },
  { country: "Pakistan", capital: "Islamabad", lat: 33.6844, lng: 73.0479, aliases: ["pakistan"] },
  { country: "Palau", capital: "Ngerulmud", lat: 7.5004, lng: 134.6243, aliases: ["palau"] },
  { country: "Palestine", capital: "Ramallah", lat: 31.9038, lng: 35.2034, aliases: ["palestine"] },
  { country: "Panama", capital: "Panama City", lat: 8.9824, lng: -79.5199, aliases: ["panama"] },
  { country: "Papua New Guinea", capital: "Port Moresby", lat: -9.4438, lng: 147.1803, aliases: ["papua new guinea"] },
  { country: "Paraguay", capital: "Asunción", lat: -25.2637, lng: -57.5759, aliases: ["paraguay"] },
  { country: "Peru", capital: "Lima", lat: -12.0464, lng: -77.0428, aliases: ["peru"] },
  { country: "Philippines", capital: "Manila", lat: 14.5995, lng: 120.9842, aliases: ["philippines", "manila"] },
  { country: "Poland", capital: "Warsaw", lat: 52.2297, lng: 21.0122, aliases: ["poland", "warsaw"] },
  { country: "Portugal", capital: "Lisbon", lat: 38.7223, lng: -9.1393, aliases: ["portugal", "lisbon"] },
  { country: "Qatar", capital: "Doha", lat: 25.2854, lng: 51.531, aliases: ["qatar", "doha"] },
  { country: "Romania", capital: "Bucharest", lat: 44.4268, lng: 26.1025, aliases: ["romania", "bucharest"] },
  { country: "Russia", capital: "Moscow", lat: 55.7558, lng: 37.6173, aliases: ["russia", "russian federation", "moscow"] },
  { country: "Saint Kitts and Nevis", capital: "Basseterre", lat: 17.3026, lng: -62.7177, aliases: ["saint kitts and nevis"] },
  { country: "Saint Lucia", capital: "Castries", lat: 14.0101, lng: -60.9875, aliases: ["saint lucia"] },
  { country: "Saint Vincent and the Grenadines", capital: "Kingstown", lat: 13.1579, lng: -61.2248, aliases: ["saint vincent and the grenadines"] },
  { country: "Samoa", capital: "Apia", lat: -13.8507, lng: -171.7514, aliases: ["samoa"] },
  { country: "San Marino", capital: "San Marino", lat: 43.9424, lng: 12.4578, aliases: ["san marino"] },
  { country: "São Tomé and Príncipe", capital: "São Tomé", lat: 0.3302, lng: 6.7333, aliases: ["sao tome and principe"] },
  { country: "Saudi Arabia", capital: "Riyadh", lat: 24.7136, lng: 46.6753, aliases: ["saudi arabia", "riyadh"] },
  { country: "Senegal", capital: "Dakar", lat: 14.7167, lng: -17.4677, aliases: ["senegal", "dakar"] },
  { country: "Serbia", capital: "Belgrade", lat: 44.7866, lng: 20.4489, aliases: ["serbia"] },
  { country: "Seychelles", capital: "Victoria", lat: -4.6191, lng: 55.4513, aliases: ["seychelles"] },
  { country: "Sierra Leone", capital: "Freetown", lat: 8.4657, lng: -13.2317, aliases: ["sierra leone"] },
  { country: "Singapore", capital: "Singapore", lat: 1.3521, lng: 103.8198, aliases: ["singapore"] },
  { country: "Slovakia", capital: "Bratislava", lat: 48.1486, lng: 17.1077, aliases: ["slovakia"] },
  { country: "Slovenia", capital: "Ljubljana", lat: 46.0569, lng: 14.5058, aliases: ["slovenia"] },
  { country: "Solomon Islands", capital: "Honiara", lat: -9.4456, lng: 159.9729, aliases: ["solomon islands"] },
  { country: "Somalia", capital: "Mogadishu", lat: 2.0469, lng: 45.3182, aliases: ["somalia", "mogadishu"] },
  { country: "South Africa", capital: "Pretoria", lat: -25.7479, lng: 28.2293, aliases: ["south africa", "pretoria"] },
  { country: "South Korea", capital: "Seoul", lat: 37.5665, lng: 126.978, aliases: ["south korea", "republic of korea", "korea", "seoul"] },
  { country: "South Sudan", capital: "Juba", lat: 4.8594, lng: 31.5713, aliases: ["south sudan", "juba"] },
  { country: "Spain", capital: "Madrid", lat: 40.4168, lng: -3.7038, aliases: ["spain", "espana", "madrid"] },
  { country: "Sri Lanka", capital: "Sri Jayawardenepura Kotte", lat: 6.8941, lng: 79.9025, aliases: ["sri lanka"] },
  { country: "Sudan", capital: "Khartoum", lat: 15.5007, lng: 32.5599, aliases: ["sudan"] },
  { country: "Suriname", capital: "Paramaribo", lat: 5.852, lng: -55.2038, aliases: ["suriname"] },
  { country: "Sweden", capital: "Stockholm", lat: 59.3293, lng: 18.0686, aliases: ["sweden", "stockholm"] },
  { country: "Switzerland", capital: "Bern", lat: 46.948, lng: 7.4474, aliases: ["switzerland", "bern", "swiss"] },
  { country: "Syria", capital: "Damascus", lat: 33.5138, lng: 36.2765, aliases: ["syria"] },
  { country: "Taiwan", capital: "Taipei", lat: 25.033, lng: 121.5654, aliases: ["taiwan"] },
  { country: "Tajikistan", capital: "Dushanbe", lat: 38.5598, lng: 68.787, aliases: ["tajikistan"] },
  { country: "Tanzania", capital: "Dodoma", lat: -6.163, lng: 35.7516, aliases: ["tanzania", "dodoma", "arusha", "east african community"] },
  { country: "Thailand", capital: "Bangkok", lat: 13.7563, lng: 100.5018, aliases: ["thailand", "bangkok"] },
  { country: "Timor-Leste", capital: "Dili", lat: -8.5569, lng: 125.5603, aliases: ["timor-leste", "east timor"] },
  { country: "Togo", capital: "Lomé", lat: 6.1319, lng: 1.2228, aliases: ["togo"] },
  { country: "Tonga", capital: "Nuku'alofa", lat: -21.1393, lng: -175.2049, aliases: ["tonga"] },
  { country: "Trinidad and Tobago", capital: "Port of Spain", lat: 10.6549, lng: -61.5019, aliases: ["trinidad and tobago"] },
  { country: "Tunisia", capital: "Tunis", lat: 36.8065, lng: 10.1815, aliases: ["tunisia"] },
  { country: "Turkey", capital: "Ankara", lat: 39.9334, lng: 32.8597, aliases: ["turkey", "turkiye", "ankara"] },
  { country: "Turkmenistan", capital: "Ashgabat", lat: 37.9601, lng: 58.3261, aliases: ["turkmenistan"] },
  { country: "Tuvalu", capital: "Funafuti", lat: -8.5211, lng: 179.1962, aliases: ["tuvalu"] },
  { country: "Uganda", capital: "Kampala", lat: 0.3476, lng: 32.5825, aliases: ["uganda", "kampala"] },
  { country: "Ukraine", capital: "Kyiv", lat: 50.4501, lng: 30.5234, aliases: ["ukraine"] },
  {
    country: "United Arab Emirates",
    capital: "Abu Dhabi",
    lat: 24.4539,
    lng: 54.3773,
    aliases: ["united arab emirates", "abu dhabi", "dubai"],
    upperAliases: ["UAE", "U.A.E."],
  },
  {
    country: "United Kingdom",
    capital: "London",
    lat: 51.5074,
    lng: -0.1278,
    aliases: ["united kingdom", "great britain", "britain", "england", "scotland", "wales", "london"],
    upperAliases: ["UK", "U.K."],
  },
  {
    country: "United States",
    capital: "Washington, D.C.",
    lat: 38.9072,
    lng: -77.0369,
    aliases: ["united states", "united states of america", "washington d.c.", "washington dc"],
    upperAliases: ["USA", "U.S.A.", "US", "U.S."],
  },
  { country: "Uruguay", capital: "Montevideo", lat: -34.9011, lng: -56.1645, aliases: ["uruguay"] },
  { country: "Uzbekistan", capital: "Tashkent", lat: 41.2995, lng: 69.2401, aliases: ["uzbekistan"] },
  { country: "Vanuatu", capital: "Port Vila", lat: -17.7333, lng: 168.3273, aliases: ["vanuatu"] },
  { country: "Vatican City", capital: "Vatican City", lat: 41.9029, lng: 12.4534, aliases: ["vatican city", "holy see"] },
  { country: "Venezuela", capital: "Caracas", lat: 10.4806, lng: -66.9036, aliases: ["venezuela"] },
  { country: "Vietnam", capital: "Hanoi", lat: 21.0285, lng: 105.8542, aliases: ["vietnam", "viet nam"] },
  { country: "Yemen", capital: "Sana'a", lat: 15.3694, lng: 44.191, aliases: ["yemen"] },
  { country: "Zambia", capital: "Lusaka", lat: -15.3875, lng: 28.3228, aliases: ["zambia", "lusaka"] },
  { country: "Zimbabwe", capital: "Harare", lat: -17.8252, lng: 31.0335, aliases: ["zimbabwe", "harare"] },
];

// Programme/scholarship keywords that unambiguously point to a host country when
// no explicit country name appears in the address or title.
const PROGRAM_COUNTRY_HINTS = [
  { pattern: /\bchevening\b/i, country: "United Kingdom" },
  { pattern: /\bdaad\b/i, country: "Germany" },
  { pattern: /\bmext\b/i, country: "Japan" },
  { pattern: /\bfulbright\b/i, country: "United States" },
  { pattern: /\berasmus\b/i, country: "Belgium" },
  { pattern: /\bkoica\b/i, country: "South Korea" },
  { pattern: /\bjica\b/i, country: "Japan" },
  { pattern: /\bturkiye\s+burslari\b/i, country: "Turkey" },
];

const ENTRY_BY_COUNTRY = new Map(
  COUNTRY_CAPITALS.map((entry) => [entry.country, entry])
);

const normalizeText = (value = "") =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const buildWordRegex = (phrase, caseSensitive = false) =>
  new RegExp(`(^|[^A-Za-z0-9])${escapeRegex(phrase)}($|[^A-Za-z0-9])`, caseSensitive ? "" : "i");

const COMPILED_COUNTRIES = COUNTRY_CAPITALS.map((entry) => ({
  entry,
  lowerRegexes: (entry.aliases || []).map((alias) => buildWordRegex(alias, false)),
  upperRegexes: (entry.upperAliases || []).map((alias) => buildWordRegex(alias, true)),
}));

const GENERIC_PLACEHOLDERS_REGEX =
  /^(global\s*\/\s*africa\s*eligible|remote\s*worldwide|worldwide|anywhere|all\s*countries|global|remote)$/i;

export const getCountryCapitalCoords = (
  query,
  { allowRwanda = true, allowProgramHints = false } = {}
) => {
  const raw = String(query || "").trim();
  if (!raw) return null;
  const normalized = normalizeText(raw);

  // Check exact full-string match first (e.g. "UK" or "usa" typed directly)
  const lowerTrim = normalized.toLowerCase();
  for (const item of COMPILED_COUNTRIES) {
    if (!allowRwanda && item.entry.country === "Rwanda") continue;
    if (
      item.entry.aliases.includes(lowerTrim) ||
      (item.entry.upperAliases || []).some((u) => u.toLowerCase() === lowerTrim)
    ) {
      return {
        lat: item.entry.lat,
        lng: item.entry.lng,
        capital: item.entry.capital,
        country: item.entry.country,
        precision: "capital",
      };
    }
  }

  // Word-bounded match inside longer text (e.g. "Remote (Germany)", "Fellowship in United Kingdom")
  for (const item of COMPILED_COUNTRIES) {
    if (!allowRwanda && item.entry.country === "Rwanda") continue;
    const hit =
      item.lowerRegexes.some((rx) => rx.test(normalized)) ||
      item.upperRegexes.some((rx) => rx.test(raw));
    if (hit) {
      return {
        lat: item.entry.lat,
        lng: item.entry.lng,
        capital: item.entry.capital,
        country: item.entry.country,
        precision: "capital",
      };
    }
  }

  if (allowProgramHints) {
    for (const hint of PROGRAM_COUNTRY_HINTS) {
      if (hint.pattern.test(normalized)) {
        const entry = ENTRY_BY_COUNTRY.get(hint.country);
        if (entry) {
          return {
            lat: entry.lat,
            lng: entry.lng,
            capital: entry.capital,
            country: entry.country,
            precision: "capital",
          };
        }
      }
    }
  }

  return null;
};

export const isInRwandaBounds = (lat, lng) => {
  const nLat = Number(lat);
  const nLng = Number(lng);
  if (!Number.isFinite(nLat) || !Number.isFinite(nLng)) return false;
  return nLat >= -3.1 && nLat <= -0.9 && nLng >= 28.7 && nLng <= 31.1;
};

export const resolveOpportunityLocationCoords = ({
  locationLabel = "",
  address = "",
  district = "",
  cityName = "",
  title = "",
  summary = "",
  scope = "",
  isOfficialPortal = false,
} = {}) => {
  const primaryLoc = String(locationLabel || address || "").trim();
  const specificPlace = [district, cityName, primaryLoc].filter(Boolean).join(" ");

  // 1. Specific Rwanda district / city (Huye, Musanze, Kigali, etc.)
  const rwandaDistrict =
    getRwandaCoords(district) ||
    getRwandaCoords(cityName) ||
    getRwandaCoords(primaryLoc);
  if (rwandaDistrict) {
    return {
      lat: rwandaDistrict.lat,
      lng: rwandaDistrict.lng,
      cityName: district || cityName || "Kigali",
      country: "Rwanda",
      capital: "Kigali",
      label: primaryLoc || `${district || cityName || "Kigali"}, Rwanda`,
      precision: "rwanda-district",
    };
  }

  // Strip wrapper like "Remote (Germany)" -> "Germany"
  const unwrappedLoc = primaryLoc
    .replace(/^remote\s*\(([^)]+)\)$/i, "$1")
    .trim();
  const isGenericLoc =
    !unwrappedLoc || GENERIC_PLACEHOLDERS_REGEX.test(unwrappedLoc);

  // 2. Non-Rwanda country directly in the explicit location/address
  if (!isGenericLoc) {
    const foreignLocCountry = getCountryCapitalCoords(unwrappedLoc, {
      allowRwanda: false,
      allowProgramHints: false,
    });
    if (foreignLocCountry) {
      return {
        lat: foreignLocCountry.lat,
        lng: foreignLocCountry.lng,
        cityName: foreignLocCountry.capital,
        country: foreignLocCountry.country,
        capital: foreignLocCountry.capital,
        label: `${foreignLocCountry.capital}, ${foreignLocCountry.country} (Capital)`,
        precision: "capital",
      };
    }
  }

  // 3. Explicit "Rwanda" in location/address or local/official Rwanda listing
  const saysRwandaInLocation = /\brwanda\b/i.test(specificPlace);
  if (saysRwandaInLocation || isOfficialPortal || scope === "rwanda") {
    // Wait: if an international scholarship lists "Addis Ababa" alongside East Africa
    if (/\baddis ababa\b/i.test(specificPlace) && !/hec\s+rwanda/i.test(title)) {
      const ethiopia = ENTRY_BY_COUNTRY.get("Ethiopia");
      return {
        lat: ethiopia.lat,
        lng: ethiopia.lng,
        cityName: ethiopia.capital,
        country: ethiopia.country,
        capital: ethiopia.capital,
        label: `${ethiopia.capital}, ${ethiopia.country}`,
        precision: "capital",
      };
    }
    const rwanda = ENTRY_BY_COUNTRY.get("Rwanda");
    return {
      lat: rwanda.lat,
      lng: rwanda.lng,
      cityName: "Kigali",
      country: "Rwanda",
      capital: "Kigali",
      label: primaryLoc || "Kigali, Rwanda",
      precision: "rwanda-center",
    };
  }

  // 4. For global/remote feeds without a country in locationLabel, check title then summary
  const titleCountry = getCountryCapitalCoords(title, {
    allowRwanda: false,
    allowProgramHints: true,
  });
  if (titleCountry) {
    return {
      lat: titleCountry.lat,
      lng: titleCountry.lng,
      cityName: titleCountry.capital,
      country: titleCountry.country,
      capital: titleCountry.capital,
      label: `${titleCountry.capital}, ${titleCountry.country} (Capital)`,
      precision: "capital",
    };
  }

  const summaryCountry = getCountryCapitalCoords(String(summary || "").slice(0, 260), {
    allowRwanda: false,
    allowProgramHints: true,
  });
  if (summaryCountry) {
    return {
      lat: summaryCountry.lat,
      lng: summaryCountry.lng,
      cityName: summaryCountry.capital,
      country: summaryCountry.country,
      capital: summaryCountry.capital,
      label: `${summaryCountry.capital}, ${summaryCountry.country} (Capital)`,
      precision: "capital",
    };
  }

  // 5. Rwanda-accessible remote/global fallback -> Kigali hub
  const rwanda = ENTRY_BY_COUNTRY.get("Rwanda");
  return {
    lat: rwanda.lat,
    lng: rwanda.lng,
    cityName: "Kigali",
    country: "Rwanda",
    capital: "Kigali",
    label: primaryLoc || "Kigali (Remote-eligible)",
    precision: "rwanda-remote",
  };
};
