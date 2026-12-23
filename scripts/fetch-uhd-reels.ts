import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const LIVE_PAGES_BASE = "https://himart-gj.github.io/himart-22/reels";

interface DriveSliceSpec {
  driveId: string;
  expectedBytes: number;
  expectedSha: string;
}

interface NamedAssetSpec extends DriveSliceSpec {
  fileName: string;
}

interface TrilogyReelSpec {
  fileName: string;
  totalBytes: number;
  totalSha256: string;
  coverFileName: string;
  cover: DriveSliceSpec;
  slices: DriveSliceSpec[];
}

const SUB_HERO_IMAGES: NamedAssetSpec[] = [
  {
    "fileName": "dec2026_sub_preed_v4_01_keyart_4x5.png",
    "driveId": "1U9o1pXbrUr0MaJveGFZXjbbY1t7vdR_i",
    "expectedBytes": 2309058,
    "expectedSha": "66a2714c41d6e7da6383162faf5524536f2ddfafe0227bcd14e0800a291445af"
  },
  {
    "fileName": "dec2026_sub_preed_v4_02_compare_4x5.png",
    "driveId": "10TLQwtQ_FWoPciHyckKtLLx9y0EYWhFD",
    "expectedBytes": 1420258,
    "expectedSha": "0c779f6196810305a262a46eb3a643cf27675bb07ae40fdf4aeca74ac939df3c"
  },
  {
    "fileName": "sub_hero_roborock.jpg",
    "driveId": "17840t8F-EKMqP-2QLt9UFT3voxUIVf79",
    "expectedBytes": 32853,
    "expectedSha": "a15864fa42be17d814c226c01fe00fa386e0148d0644087e3024c06d24f7e3d8"
  },
  {
    "fileName": "sub_hero_bespoke4d.jpg",
    "driveId": "1la6em7uJbRoYBzFrVAq14_ZOTli07cUl",
    "expectedBytes": 12170,
    "expectedSha": "ccebc4abb87404b08ecc8866a9474365f0b1a6d6836558625747539d13a3c261"
  },
  {
    "fileName": "sub_hero_washcombo.jpg",
    "driveId": "1c_X9TpKbiEI5JTT5Baj1mhVg1mACbaPs",
    "expectedBytes": 24624,
    "expectedSha": "1c9436d29ebf571504651e912432fd2431b8c168183edfde41827db73add5a06"
  },
  {
    "fileName": "sub_hero_oled65.jpg",
    "driveId": "17PveUHo7TSAv3RRzG-e91KwptFtdfzdQ",
    "expectedBytes": 39168,
    "expectedSha": "37f72fa0c7753a6c3b9aedd123c5e5d7749392cf8a177270dbeaacc7d4799a81"
  },
  {
    "fileName": "sub_hero_cordless.jpg",
    "driveId": "1vn-oox-yTB7K1CBNfkO5IWtXRJhJuJ80",
    "expectedBytes": 14270,
    "expectedSha": "e0a755cbefa5a8d2a84c0e100107670b6d080f57d9843e0a0e5525ac0b46ccbf"
  },
  {
    "fileName": "sub_hero_cuckoo_ih.jpg",
    "driveId": "1MoLleT2d1CrgpvTcJ7fPdmF2c_BZsXNV",
    "expectedBytes": 19788,
    "expectedSha": "bfb22a4352ba2efe818fe3fc82cce8c4190a6f6e531df031aa820f1bb043668d"
  }
];

const SUB_TRILOGY_REELS: TrilogyReelSpec[] = [
  {
    "fileName": "20261225_yearend_3hero_uhd_60fps.mp4",
    "totalBytes": 7559882,
    "totalSha256": "14da4f1de1c8dcc6b40693b6b38e65f485a116154a6bbc6cf161761db9bb6fd8",
    "coverFileName": "20261225_yearend_3hero_cover_9x16.png",
    "cover": {
      "driveId": "1ONvEmDMSvrHNgpuFKnv6W1XYihXijEpC",
      "expectedBytes": 519800,
      "expectedSha": "99345a5e729f6da8c05d42cdd1a467281be8568c018b7171fb5a813f5c648ee2"
    },
    "slices": [
      {
        "driveId": "11Vp6kIjur2vf99a2YPlki7TafMdbWUYz",
        "expectedBytes": 3779941,
        "expectedSha": "90e76a319498cd4fc09920db762c293a03494d31d6b9ffab5ff52873eef69803"
      },
      {
        "driveId": "1u-AnVNw8uv6gLruRb_MmNH_QhD7o9Dif",
        "expectedBytes": 3779941,
        "expectedSha": "e3b0685c3fc8f8ebec488b2385b37e65791bcf1f059268dd0d92718bd80989bc"
      }
    ]
  },
  {
    "fileName": "20261224_kinetic_poster_double_fair_uhd_60fps.mp4",
    "totalBytes": 17907039,
    "totalSha256": "07b096c0fe666e277293f8f872ff648e1e3a437a7b77caacd7842672c4a1f54e",
    "coverFileName": "20261224_kinetic_poster_double_fair_cover_9x16.png",
    "cover": {
      "driveId": "1K4p-kWTWUzgHiMAd_DM4kCz-BcGAXD9q",
      "expectedBytes": 1331466,
      "expectedSha": "aa07066a33d83cd108925c5947d97072e177633703bca046c9d924c8ef70468d"
    },
    "slices": [
      {
        "driveId": "1h7MrTlzBoUkgQstwyiroStHTkOvIc6tW",
        "expectedBytes": 4600000,
        "expectedSha": "55f544ae42212b268e21d31575dae4eb177dc6e93976d76e38e86335c36c57ea"
      },
      {
        "driveId": "1eRGo6mq3onhWmugnT9MAk6d_Hqb76HKX",
        "expectedBytes": 4600000,
        "expectedSha": "9c04f89d560bc1f27fc1db93cb82b2e26ba2d77cfc2f3b2fb62656466007922f"
      },
      {
        "driveId": "1wQpMjkexWEVC8eSvNm725DWYepRYlr7H",
        "expectedBytes": 4600000,
        "expectedSha": "b9f500abbff5ca3077887a01294f224d728591208a57df888882a82f884cc9c8"
      },
      {
        "driveId": "1DDmpu5CstTa-WeThkQJD8Gu1u72YpsQS",
        "expectedBytes": 4107039,
        "expectedSha": "ab1dd278b923fe4e11b374354fbeaa95aaab779d0d89abfd5c5540c447bb0159"
      }
    ]
  },
  {
    "fileName": "20261224_bridal_movein_double_fair_uhd_60fps.mp4",
    "totalBytes": 17907039,
    "totalSha256": "07b096c0fe666e277293f8f872ff648e1e3a437a7b77caacd7842672c4a1f54e",
    "coverFileName": "20261224_bridal_movein_double_fair_cover_9x16.png",
    "cover": {
      "driveId": "1K4p-kWTWUzgHiMAd_DM4kCz-BcGAXD9q",
      "expectedBytes": 1331466,
      "expectedSha": "aa07066a33d83cd108925c5947d97072e177633703bca046c9d924c8ef70468d"
    },
    "slices": [
      {
        "driveId": "1h7MrTlzBoUkgQstwyiroStHTkOvIc6tW",
        "expectedBytes": 4600000,
        "expectedSha": "55f544ae42212b268e21d31575dae4eb177dc6e93976d76e38e86335c36c57ea"
      },
      {
        "driveId": "1eRGo6mq3onhWmugnT9MAk6d_Hqb76HKX",
        "expectedBytes": 4600000,
        "expectedSha": "9c04f89d560bc1f27fc1db93cb82b2e26ba2d77cfc2f3b2fb62656466007922f"
      },
      {
        "driveId": "1wQpMjkexWEVC8eSvNm725DWYepRYlr7H",
        "expectedBytes": 4600000,
        "expectedSha": "b9f500abbff5ca3077887a01294f224d728591208a57df888882a82f884cc9c8"
      },
      {
        "driveId": "1DDmpu5CstTa-WeThkQJD8Gu1u72YpsQS",
        "expectedBytes": 4107039,
        "expectedSha": "ab1dd278b923fe4e11b374354fbeaa95aaab779d0d89abfd5c5540c447bb0159"
      }
    ]
  },
  {
    "fileName": "20261223_winter_bath_sink_uhd_60fps.mp4",
    "totalBytes": 11466581,
    "totalSha256": "fbc04bfdc4ce3a7c9a292b815e5260b6672b14da18ee6b2650276216e66ea47a",
    "coverFileName": "20261223_winter_bath_sink_cover_9x16.png",
    "cover": {
      "driveId": "1LGDrH6PQLWBKwMmHyzwjbEWDec52dB_L",
      "expectedBytes": 1595110,
      "expectedSha": "60ec05a321d8f86622265d215e8d9a59a4df0bc6ffd9039564d344294a5658ec"
    },
    "slices": [
      {
        "driveId": "100ncZ0Jl-fmi07xh1ZVTwciBQ8_ewJka",
        "expectedBytes": 4194304,
        "expectedSha": "3d727403168037ea77e7540129cbc1b0ad0f72c645140b0bc0ff653692a9f6ab"
      },
      {
        "driveId": "1T-b0QVXLvJ_sHFQmLdTzUjWwXvCOdVmz",
        "expectedBytes": 4194304,
        "expectedSha": "27ede622067dd52f3543eddaa2e6ca8ddf5cfe283d25707c6667fbefc93a2579"
      },
      {
        "driveId": "1mctBnXLUANVRKqid6-vl4WYqiPU-N-b0",
        "expectedBytes": 3077973,
        "expectedSha": "af4be51604c11d3be89d23f292c638683cb56b48d5cd1fa58e3294641da2f793"
      }
    ]
  },
  {
    "fileName": "20261222_custom_cabinet_uhd_60fps.mp4",
    "totalBytes": 17944509,
    "totalSha256": "2e80df56c16436e4a01735378f4c78d69886686842f8f0f7fcd58aacd0ede297",
    "coverFileName": "20261222_custom_cabinet_cover_9x16.png",
    "cover": {
      "driveId": "1mbIm2efF6W-zu4mgtqbcVAi7YeHJCUd9",
      "expectedBytes": 1272339,
      "expectedSha": "ed9ac20b00cfd3505cab6db10b9f514770bcc7c5472f981b5ff8c59dc3edc27d"
    },
    "slices": [
      {
        "driveId": "1hAQfnYC7qNx2uGC4_lSKpXqSX6-H59EE",
        "expectedBytes": 5242880,
        "expectedSha": "96964eec4b81549bde300bf9abced8057ea468026c7b45fc36efd03464d488c6"
      },
      {
        "driveId": "1cwt6q__SUA9IMR6Vo3IJn7-PcWkH3yv1",
        "expectedBytes": 5242880,
        "expectedSha": "4ef72afa6568d217af7e714b6187188cd84220acf7d6dd87fea1af8550f049a7"
      },
      {
        "driveId": "13okya8yoMXb4IVXs3E2YEw-f1EgQEW6Y",
        "expectedBytes": 5242880,
        "expectedSha": "18212f0104a5ffa81f260a31d44913dd1695cf3ad29073957ad9e96dedf9850a"
      },
      {
        "driveId": "1uQIfHKQueDjH8E4DnYjgyWcvT5-N-Wt6",
        "expectedBytes": 2215869,
        "expectedSha": "d9fa1da9fa5023f643ffec342f4273d4cf22832641c6f633fee4a9b73715f9e6"
      }
    ]
  },
  {
    "fileName": "20261221_jan_newyear_double_benefit_uhd_60fps.mp4",
    "totalBytes": 10803409,
    "totalSha256": "3746d044d193d50c63bb06b3ba0e1fd12dbf682812dec19affe3e05ab92fbcbb",
    "coverFileName": "20261221_jan_newyear_double_benefit_cover_9x16.png",
    "cover": {
      "driveId": "1XzFMuUuQUMwN7GOIQNLBqRBbGp8qnXJ9",
      "expectedBytes": 801581,
      "expectedSha": "4c7ed8c6ec35b9196d792d2a693f103dfceaee1583b37b261ac0b4bb5cc23cdf"
    },
    "slices": [
      {
        "driveId": "11qN6lPW-nAsDsMkVmNgm4-5tNQJPpuyV",
        "expectedBytes": 5500000,
        "expectedSha": "f391a507775d6256a12a6cd1c42153951080537c0455beaa73891269b50d45d0"
      },
      {
        "driveId": "1VG5B9Q_U4pNW5JYrG_8yjtGjgSpU5_6k",
        "expectedBytes": 5303409,
        "expectedSha": "f0825c5d90072051f7c17d566879655f0af6639d5a755a26864f041159dc29a2"
      }
    ]
  },
  {
    "fileName": "20261220_sub_preed_03b_smart_briefing_60fps.mp4",
    "totalBytes": 4667355,
    "totalSha256": "",
    "coverFileName": "20261220_sub_preed_03b_cover_9x16.png",
    "cover": {
      "driveId": "1F3ooAcFM1UgdsLKefQXRxpXlthAKZST1",
      "expectedBytes": 1531109,
      "expectedSha": ""
    },
    "slices": [
      {
        "driveId": "1b8947zhl_F29n_29J_qSf1CfQhHoq2nT",
        "expectedBytes": 4667355,
        "expectedSha": ""
      }
    ]
  },
  {
    "fileName": "20261218_it_audio_gift_uhd_60fps.mp4",
    "totalBytes": 15552256,
    "totalSha256": "454c4831850b47d3b2a255bb9b93af631a91736714136beb1b846cf82246e58d",
    "coverFileName": "20261218_it_audio_gift_cover_9x16.png",
    "cover": {
      "driveId": "1NGQn6mcSrKFoyZGp68gzZbi6Hm754N8_",
      "expectedBytes": 1695575,
      "expectedSha": "9d959796c74c6623c1a7aeb854b4d7c3fb2ba7c32636c96d082035a938109a69"
    },
    "slices": [
      {
        "driveId": "1df24cjPIccEMT2XXWMgD4ijcNtXW6-GQ",
        "expectedBytes": 5400000,
        "expectedSha": "d4d802cc9ff589d67e0d90a562a7088eb6af1c78d1bbbc5824ac5ce3bc2e589f"
      },
      {
        "driveId": "1q-9-tCzumjV-hthTfWqFsI605hWb7i5X",
        "expectedBytes": 5400000,
        "expectedSha": "d3217fb5eb27f6ca578e364d3d73e92192958e4718a543ec2301074d090e7d13"
      },
      {
        "driveId": "1fZVHnhGfwxhN9Obz-x3hkGsjHVQ3RoTM",
        "expectedBytes": 4752256,
        "expectedSha": "18fd60de483e4441b3f679a88b793dd6c388fc08664b437c2f1564c673f9ddce"
      }
    ]
  },
  {
    "fileName": "20261217_plux_monitor_mouse_uhd_60fps.mp4",
    "totalBytes": 9990664,
    "totalSha256": "51a9610b48ecbf7768a648980e089c128db68985b5e6a839e43593882e7095e9",
    "coverFileName": "20261217_plux_monitor_mouse_cover_9x16.png",
    "cover": {
      "driveId": "1Smx65bJ3yvF7pAiXvivf4YzV6OhExUmz",
      "expectedBytes": 1632236,
      "expectedSha": "3ce8c96810e9913d58dadd91e4c6db7187b5f6e7dfac420dfbe3cba2e87452d4"
    },
    "slices": [
      {
        "driveId": "1xBehU_AMBPN2CUltOhjaE2QXtcsKb2zb",
        "expectedBytes": 5300000,
        "expectedSha": "4e27162b66761aaf13438f315751428b52d1c832aa5a787e4c4f10f70b3659e7"
      },
      {
        "driveId": "1ggj1F-GOp0p7r3mdCaGxuvz6n6QJ_5Np",
        "expectedBytes": 4690664,
        "expectedSha": "b0782725794e535bf59d07d9ce423fa1200d4fd3a5621e0fb22fb11b7f10c601"
      }
    ]
  },
  {
    "fileName": "dec2026_sub_preed_v4_03_reel_uhd_60fps.mp4",
    "totalBytes": 21180111,
    "totalSha256": "7ffcf803bfb453338b2f9b1a3626cb14e408c28b3c09ab09cd2152e697a967fe",
    "coverFileName": "dec2026_sub_preed_v4_04_cover_9x16.png",
    "cover": {
      "driveId": "1j1N2-ioSLxfXoc9g6AO6JNVXq_8n6odu",
      "expectedBytes": 1127560,
      "expectedSha": "eda77e26579571550a04ea8a201b37961eab6f92a93ca9330d1661bcc48b78e9"
    },
    "slices": [
      {
        "driveId": "1oBZQvhrWE2y1dlbzWMfCwg6HhatIYtcS",
        "expectedBytes": 4500000,
        "expectedSha": "6867c8bf3b4d950da5c0c1616d46913d364e76b04b08849f6ae7cadd8e79354b"
      },
      {
        "driveId": "1itpgteoheGm_tdk1pHEcH8Z5k6LdogR8",
        "expectedBytes": 4500000,
        "expectedSha": "d0ec4656362538f0863d49f65ce55f7db6232188ec48614751075971717938d3"
      },
      {
        "driveId": "18ezKYwUcMVR5yBl9fJqHh4dD9oHIAak0",
        "expectedBytes": 4500000,
        "expectedSha": "162d3dc4c950a83dd35e629fbde38ecc158d994a712d32dc16a6a11aa212e73a"
      },
      {
        "driveId": "14TNzmxn7y0Gj9RgVREIRF0dcIRE7W9rY",
        "expectedBytes": 4500000,
        "expectedSha": "5d3c747de196f36a65adb59a03c70352c1552d427d3e1d81f5a6584fa81c5271"
      },
      {
        "driveId": "1mnRp9EJDhIBOd4KGLYz61hUQEgw0bW8l",
        "expectedBytes": 3180111,
        "expectedSha": "3e054ac9415a7f7ee380b34f6abfb9b920a7b9793c2b4456c6fd9361467bb68e"
      }
    ]
  },
  {
    "fileName": "20261211_apt_brandweek_cabinet_uhd_60fps.mp4",
    "totalBytes": 15533760,
    "totalSha256": "67f4ee0888912e90dd0d51da6cd0989344c85e34a238262d55b85787c720cd56",
    "coverFileName": "20261211_apt_brandweek_cabinet_cover_9x16.jpg",
    "cover": {
      "driveId": "1XjaNCemC5ch1TUwyeOARx6qvmjrcTKAS",
      "expectedBytes": 186811,
      "expectedSha": "acc3e1e171734b4f565de1e4fcf25924bde9d5eb72b5a51dc0b24eea614a7db3"
    },
    "slices": [
      {
        "driveId": "1h1oBrBZKNP8QDuucHVm2WzsDP1XDKoiu",
        "expectedBytes": 4500000,
        "expectedSha": "33ab00dddf9bed4e3a5f19e2035720504daeb433643747428141146709f930ca"
      },
      {
        "driveId": "1Bz_3W4CzCzohzqDKqBtoOFSWnSm_BDqZ",
        "expectedBytes": 4500000,
        "expectedSha": "7a05fe3977a8f844cdd9dfc30cd4d839bb40861fa12fe2b8ea78f2abb64d8cf1"
      },
      {
        "driveId": "10Tk5NRx8q410Lb70a6cwzl3dVUf-NYBx",
        "expectedBytes": 4500000,
        "expectedSha": "3802de8856b1cd33357d9b9cb9daa7fd255d571d516f5a1c47704c91c41848ba"
      },
      {
        "driveId": "1w69CrDTCrnA_cmSVdusJyJRd_V3LSJFc",
        "expectedBytes": 2033760,
        "expectedSha": "fc361d7d06b55de5ffece3e348384568d1ca40294492e4d1dd0edcb9d5cca734"
      }
    ]
  },
  {
    "fileName": "20261212_sub_ep1_0won_allcare_uhd_60fps.mp4",
    "totalBytes": 19468568,
    "totalSha256": "8d87b0c56f2cf06b30fa13ed5d366daebf71665fab9c5d44c7c5cdf17b095bde",
    "coverFileName": "20261212_sub_ep1_cover_9x16.png",
    "cover": {
      "driveId": "1e2VEN7QxjbK24g2eKLbDTYXelGGPK86L",
      "expectedBytes": 725691,
      "expectedSha": "bb6d41811347ec741a3528b8c96803b43736a13dde019be7b4c5cbb21f30e546"
    },
    "slices": [
      {
        "driveId": "1jwz1T9C3HpXPDtkXXiz5W-lz1zeJdJ7w",
        "expectedBytes": 4500000,
        "expectedSha": "1af23414513448d6db53e7b7c60d414216293511edaa15edd65eb1c5614c73f5"
      },
      {
        "driveId": "11Wgf_407y7boUoPY78r4cvKMpEV56e3s",
        "expectedBytes": 4500000,
        "expectedSha": "953f765a47ea9d601cb90bfa01b881496ca244489b71e0373e7d15e5c5c4b20a"
      },
      {
        "driveId": "1iB-YO17dzQjAqdreXHPgA4CBuU0LayjD",
        "expectedBytes": 4500000,
        "expectedSha": "eb245bfc6367801efd60db500312c057a19b4c56ce4774bfe5c0644521e4256b"
      },
      {
        "driveId": "1V-Yqw1FhZmnaKy8N-yPUAiZ6v-j6I57n",
        "expectedBytes": 4500000,
        "expectedSha": "1850dac34ea8834cb7a9c798eb8d79ba5662282b4de6eb7050bf912052271f10"
      },
      {
        "driveId": "1VHO9L1tfiiEsWRAZ3voCRNlq3qDEJCbz",
        "expectedBytes": 1468568,
        "expectedSha": "c0b0b4dfd0ca6f8f552af111cd4783aa8addeed0b3c3f2bb15a662607330ceae"
      }
    ]
  },
  {
    "fileName": "20261213_sub_ep2_nocard_roborock_uhd_60fps.mp4",
    "totalBytes": 20859314,
    "totalSha256": "26bd6fbfcdf449400e6b11abc3a7793d604c329b87d456529427c3d037a3de34",
    "coverFileName": "20261213_sub_ep2_cover_9x16.png",
    "cover": {
      "driveId": "1yK5cLeRLf8R0vTftLJkM_e6gysBCZY8o",
      "expectedBytes": 560134,
      "expectedSha": "b96941252f14325f43218a5eb4d4f229528ae642c6c89be17762311015806360"
    },
    "slices": [
      {
        "driveId": "1RHnqetx18GHODIvkt3PL2ktHGkFWVw6p",
        "expectedBytes": 4500000,
        "expectedSha": "74ec312d55050d3c89ca74744f84dc6dce45a41c87ab311fa33562aa8da97b30"
      },
      {
        "driveId": "1qQ_HV_tPmsTDwuWMoNci1aKS0wkFJIk1",
        "expectedBytes": 4500000,
        "expectedSha": "997f80348c8bf79d32cb63df933227e67989489587ab7cbcb623b371ed64a30d"
      },
      {
        "driveId": "1E6YzgGlN9DUSybPmWNG7dUBJkDTbk2AP",
        "expectedBytes": 4500000,
        "expectedSha": "ac84a9d762833d601fb7e0fcbe67823d8883d01160d8d179a84a103235873e1c"
      },
      {
        "driveId": "1W926ygBp19L1Ab0BR1C1RGWnQ0Cid1vN",
        "expectedBytes": 4500000,
        "expectedSha": "f1be26a70d4ef2ec7a83eea6517040bc56e26f544aed36dbda94a53a0c8f2baf"
      },
      {
        "driveId": "1vLWL4rm3FbTY0EzGc5qqMv1CST39Zavw",
        "expectedBytes": 2859314,
        "expectedSha": "39ec0eddf8ee63a587dfc6c26f3b5d6e027ba35d5ee49bda278e63d8ff72936a"
      }
    ]
  },
  {
    "fileName": "20261214_sub_ep3_refund_1080m_uhd_60fps.mp4",
    "totalBytes": 24656811,
    "totalSha256": "a39dd36543be263e7c2c9413f9c243aab309ee59b6ffa09ffff1a2f283b6f8cf",
    "coverFileName": "20261214_sub_ep3_cover_9x16.png",
    "cover": {
      "driveId": "19fv041Pc0g9pb8vV4DgZhlO_dBDfgdo0",
      "expectedBytes": 1101228,
      "expectedSha": "e13632a0ff4a13fee170a7708e183d99f7be80df41439542448741996e0c72f7"
    },
    "slices": [
      {
        "driveId": "1TEqyVM5j-eN0ONfie3s-DEkZPXcHWuhK",
        "expectedBytes": 4500000,
        "expectedSha": "3dd9ca804f71a8584c74eb8e6addc310216df4901894db493ae437c00a096b51"
      },
      {
        "driveId": "1XMReWWRtxFiOSeuLYsqTcHbKYCn6-RGz",
        "expectedBytes": 4500000,
        "expectedSha": "1faf90a9b49fbc96f0fcf5802c14adc5e57933b4ad9dc89bec64509942d27718"
      },
      {
        "driveId": "1m7DXxNJtv5UKfSoKu4C1FruOQVWK2yyW",
        "expectedBytes": 4500000,
        "expectedSha": "91e3798c11151e7b0b9e97f26049fae66a93ac9bb1cd938f677ad15c1bf85908"
      },
      {
        "driveId": "1W4ZPCQVtVpf6IPDiw79uC3JcejwwaJBb",
        "expectedBytes": 4500000,
        "expectedSha": "610557168e5fd2dccd84d30bc1161a3cc37ab7844d744142bfd34b8c09fd5b94"
      },
      {
        "driveId": "144on2M34nCdOrHBypuHF0oprT9f0m6fE",
        "expectedBytes": 4500000,
        "expectedSha": "7cd7406c10a1c3a97aa78bdd3112b7bd4996f75efde1e65672f13d2fe048df99"
      },
      {
        "driveId": "15zz8cPMCj60-38k2vHLw69oWN62G-3wE",
        "expectedBytes": 2156811,
        "expectedSha": "3b933cb312060da566b1d03a05b0f93613a431c9475928bc943548215dde233a"
      }
    ]
  },
  {
    "fileName": "20261215_holiday_gift_homecafe_uhd_60fps.mp4",
    "totalBytes": 13160501,
    "totalSha256": "9687ea1447731fd3618e63ac921a701b2df1416386e80d29decafdacbb4f022f",
    "coverFileName": "20261215_holiday_gift_homecafe_cover_9x16.jpg",
    "cover": {
      "driveId": "19hycaWqEknOTCCNqYNUwaOCjBAVSCst8",
      "expectedBytes": 905522,
      "expectedSha": "ce7e4bc59d59714c0cd27f3f49277bccb75e3ab562455c401016790cb4a4d931"
    },
    "slices": [
      {
        "driveId": "1NwmZ-2ggzuVJfdYJFzzM-4MY1wuHN-xL",
        "expectedBytes": 6500000,
        "expectedSha": "22379ffd52d3a466d768f832b885a114174a60098979d18019d3f23021e573e4"
      },
      {
        "driveId": "1p2mzlrLA5LwQQ57Tw5yr0M9GaGYGZ2Vp",
        "expectedBytes": 6500000,
        "expectedSha": "e7bc2cfa86e6fc131bca112e0876b552bd71e12cbac55cbb350672ebea07f64d"
      },
      {
        "driveId": "1lJIwXZde3z6rmxE56Ifq78qMCvn5RRNE",
        "expectedBytes": 160501,
        "expectedSha": "024ba3d0c4d4c5925d2599e690487991239fc412c57f7443b9e1b6260812e959"
      }
    ]
  },
  {
    "fileName": "20261216_soomgo_homeservice_uhd_60fps.mp4",
    "totalBytes": 10772893,
    "totalSha256": "36fedc0471536397142d48830f3f793b9e16139772c8ec8314bf97291106d592",
    "coverFileName": "20261216_soomgo_homeservice_cover_9x16.png",
    "cover": {
      "driveId": "1tmyM1VJ0cu6Qqb5B_OQTlOYz727Vqhus",
      "expectedBytes": 1760598,
      "expectedSha": "1a62e052db2e773b103b472fb13ba042b8a2405aa8f9eafeb8ccbdf5fc19abf1"
    },
    "slices": [
      {
        "driveId": "1Wri_PV4JjF4plZ22M546Nwq8_FtEkmNQ",
        "expectedBytes": 5500000,
        "expectedSha": "b672d2badce95c4d54bd94b60cffa1090517b45e5c2c443cfb309d647b4e1ef9"
      },
      {
        "driveId": "1BBlLGr7yHPTnDvlHfWLfx3wvXzIxiM5F",
        "expectedBytes": 5272893,
        "expectedSha": "66caf30f904637a1a3eb9bf0cc5a3a7cbbc32cf23e9b7fab96d16138f9973361"
      }
    ]
  }
];

async function downloadDriveFile(id: string, expectedBytes?: number, expectedSha?: string): Promise<Buffer> {
  const urls = [
    `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`,
    `https://drive.google.com/uc?export=download&id=${id}&confirm=t`,
  ];
  for (const url of urls) {
    for (let attempt = 1; attempt <= 4; attempt++) {
      const resp = await fetch(url, { redirect: "follow" });
      if (!resp.ok) continue;
      const arr = await resp.arrayBuffer();
      const buf = Buffer.from(arr);
      if (expectedBytes && buf.length !== expectedBytes) continue;
      if (expectedSha) {
        const digest = crypto.createHash("sha256").update(buf).digest("hex");
        if (digest !== expectedSha) continue;
      }
      if (buf.length > 1000) return buf;
    }
  }
  throw new Error(`Failed to fetch Drive asset ${id}`);
}

async function preserveExistingLiveAssets(outDir: string): Promise<void> {
  const existingFiles = [
    "dishwasher_washer_care_uhd_60fps.mp4",
    "dishwasher_washer_care_status.json",
    "kepco_rebate_2026_flow_cover_9x16.png",
    "kepco_rebate_2026_flow_uhd_60fps.mp4",
    "kepco_rebate_2026_flow_status.json",
    "sub_vs_lump_3bundle_cover_9x16.png",
    "sub_vs_lump_3bundle_uhd_60fps.mp4",
    "sub_vs_lump_3bundle_status.json",
    "compact_space_400kwh_cover_9x16.png",
    "compact_space_400kwh_uhd_60fps.mp4",
    "compact_space_400kwh_status.json",
    "padding_loft_care_cover_9x16.png",
    "padding_loft_care_uhd_60fps.mp4",
    "padding_loft_care_status.json",
    "dec2026_main_img1_clean_4x5.png",
    "dec2026_main_img1_4x5.png",
    "dec2026_main_img2_clean_4x5.png",
    "dec2026_main_img2_4x5.png",
    "dec2026_main_cover_clean_9x16.png",
    "dec2026_main_cover_9x16.png",
    "dec2026_sub_img1_4x5.png",
    "dec2026_sub_cover_9x16.png",
    "dec2026_main_reel_clean_uhd_60fps.mp4",
    "dec2026_main_reel_bgm02_uhd_60fps.mp4",
    "dec2026_main_reel_uhd_60fps.mp4",
    "dec2026_sub_reel_clean_uhd_60fps.mp4",
    "dec2026_sub_reel_bgm04_uhd_60fps.mp4",
    "dec2026_sub_reel_uhd_60fps.mp4",
    "dec2026_status.json",
    "dec2026_bgm_v2_status.json",
    "dec2026_clean_v3_status.json",
    "20261202_sleep_mat_37c_cover_9x16.png",
    "20261202_sleep_mat_37c_uhd_60fps.mp4",
    "20261202_sleep_mat_37c_status.json",
    "20261203_air_care_cover_9x16.png",
    "20261203_air_care_uhd_60fps.mp4",
    "20261203_air_care_status.json",
    "20261204_airfryer_homeparty_cover_9x16.png",
    "20261204_airfryer_homeparty_uhd_60fps.mp4",
    "20261204_airfryer_homeparty_status.json",
    "20261205_hairdryer_holidaygift_cover_9x16.png",
    "20261205_hairdryer_holidaygift_uhd_60fps.mp4",
    "20261205_hairdryer_holidaygift_status.json",
    "20261209_bathroom_heater_cover_9x16.png",
    "20261209_bathroom_heater_uhd_60fps.mp4",
    "20261209_bathroom_heater_status.json",
    "20261210_plux_1plus1_cover_9x16.jpg",
    "20261210_plux_1plus1_uhd_60fps.mp4",
    "20261210_plux_1plus1_status.json",
    "20261211_apt_brandweek_cabinet_cover_9x16.jpg",
    "20261211_apt_brandweek_cabinet_uhd_60fps.mp4",
    "20261212_sub_ep1_cover_9x16.png",
    "20261212_sub_ep1_0won_allcare_uhd_60fps.mp4",
    "20261213_sub_ep2_cover_9x16.png",
    "20261213_sub_ep2_nocard_roborock_uhd_60fps.mp4",
    "20261214_sub_ep3_cover_9x16.png",
    "20261214_sub_ep3_refund_1080m_uhd_60fps.mp4",
    "20261215_holiday_gift_homecafe_cover_9x16.jpg",
    "20261215_holiday_gift_homecafe_uhd_60fps.mp4",
    "20261216_soomgo_homeservice_cover_9x16.png",
    "20261216_soomgo_homeservice_uhd_60fps.mp4",
    "20261217_plux_monitor_mouse_cover_9x16.png",
    "20261217_plux_monitor_mouse_uhd_60fps.mp4",
    "20261218_it_audio_gift_cover_9x16.png",
    "20261218_it_audio_gift_uhd_60fps.mp4",
    "20261212_sub_trilogy_status.json",
  ];
  for (const fn of existingFiles) {
    try {
      const resp = await fetch(`${LIVE_PAGES_BASE}/${fn}`, { redirect: "follow" });
      if (resp.ok) {
        const buf = Buffer.from(await resp.arrayBuffer());
        if (buf.length > 100) {
          fs.writeFileSync(path.join(outDir, fn), buf);
          console.log(`Preserved live asset ${fn} (${buf.length} bytes)`);
        }
      }
    } catch (err) {
      console.warn(`Skip preserving ${fn}:`, err);
    }
  }
}

async function publishSubHeroImages(outDir: string): Promise<void> {
  for (const item of SUB_HERO_IMAGES) {
    const buf = await downloadDriveFile(item.driveId, item.expectedBytes, item.expectedSha);
    fs.writeFileSync(path.join(outDir, item.fileName), buf);
    console.log(`Published hero image ${item.fileName} (${buf.length} bytes)`);
  }
}

async function publishSubTrilogyUhdAssets(outDir: string): Promise<void> {
  const summary: Array<Record<string, unknown>> = [];
  for (const reel of SUB_TRILOGY_REELS) {
    const coverBuf = await downloadDriveFile(
      reel.cover.driveId,
      reel.cover.expectedBytes,
      reel.cover.expectedSha
    );
    const coverSha = crypto.createHash("sha256").update(coverBuf).digest("hex");
    fs.writeFileSync(path.join(outDir, reel.coverFileName), coverBuf);

    const buffers: Buffer[] = [];
    for (const s of reel.slices) {
      const b = await downloadDriveFile(s.driveId, s.expectedBytes, s.expectedSha);
      buffers.push(b);
    }
    const fullMp4 = Buffer.concat(buffers);
    const fullSha = crypto.createHash("sha256").update(fullMp4).digest("hex");
    if (
      fullMp4.length !== reel.totalBytes ||
      (reel.totalSha256 && fullSha !== reel.totalSha256)
    ) {
      throw new Error(
        `Integrity mismatch on ${reel.fileName}: got bytes=${fullMp4.length} sha=${fullSha}`
      );
    }
    fs.writeFileSync(path.join(outDir, reel.fileName), fullMp4);
    summary.push({
      fileName: reel.fileName,
      videoBytes: fullMp4.length,
      videoSha256: fullSha,
      coverFileName: reel.coverFileName,
      coverBytes: coverBuf.length,
      coverSha256: reel.cover.expectedSha || coverSha,
    });
    console.log(`Published ${reel.fileName} (${fullMp4.length} bytes, sha256=${fullSha})`);
  }
  fs.writeFileSync(
    path.join(outDir, "20261212_sub_trilogy_status.json"),
    JSON.stringify({ ok: true, updatedAt: new Date().toISOString(), items: summary }, null, 2),
    "utf-8"
  );
  fs.writeFileSync(
    path.join(outDir, "dec2026_sub_preed_v4_status.json"),
    JSON.stringify(
      {
        ok: true,
        bundle: "dec2026-sub-preed-v4-uhd",
        updatedAt: new Date().toISOString(),
        cdnBase: LIVE_PAGES_BASE,
        assets: [
          {
            slot: "01_keyart_4x5_2x_retina",
            url: `${LIVE_PAGES_BASE}/dec2026_sub_preed_v4_01_keyart_4x5.png`,
            dimensions: "2160x2700",
            bytes: 2309058,
            sha256: "66a2714c41d6e7da6383162faf5524536f2ddfafe0227bcd14e0800a291445af"
          },
          {
            slot: "02_compare_4x5_2x_retina",
            url: `${LIVE_PAGES_BASE}/dec2026_sub_preed_v4_02_compare_4x5.png`,
            dimensions: "2160x2700",
            bytes: 1420258,
            sha256: "0c779f6196810305a262a46eb3a643cf27675bb07ae40fdf4aeca74ac939df3c"
          },
          {
            slot: "03_reel_9x16_4k_supersampled_uhd_60fps",
            url: `${LIVE_PAGES_BASE}/dec2026_sub_preed_v4_03_reel_uhd_60fps.mp4`,
            dimensions: "1080x1920@60fps",
            videoBitrateKbps: 9309,
            bytes: 21180111,
            sha256: "7ffcf803bfb453338b2f9b1a3626cb14e408c28b3c09ab09cd2152e697a967fe"
          },
          {
            slot: "04_cover_9x16_4k_supersampled",
            url: `${LIVE_PAGES_BASE}/dec2026_sub_preed_v4_04_cover_9x16.png`,
            dimensions: "1080x1920",
            bytes: 1127560,
            sha256: "eda77e26579571550a04ea8a201b37961eab6f92a93ca9330d1661bcc48b78e9"
          }
        ]
      },
      null,
      2
    ),
    "utf-8"
  );
}

async function main(): Promise<void> {
  const outDir = path.join(process.cwd(), "dist", "reels");
  fs.mkdirSync(outDir, { recursive: true });
  await preserveExistingLiveAssets(outDir);
  await publishSubHeroImages(outDir);
  await publishSubTrilogyUhdAssets(outDir);
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
