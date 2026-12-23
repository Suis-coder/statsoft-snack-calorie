/* 由 python/06_make_datajs.py 自動產生，請勿手動修改 */
window.SNACK_DATA = {
  "meta": {
    "is_demo": false,
    "generated_at": "2026-12-23",
    "source_commit": "b52df1f",
    "sources": [
      "食藥署食品營養成分資料集",
      "2024 Adult Compendium of Physical Activities",
      "Byrne et al. (2005)"
    ]
  },
  "params": {
    "person_cv": 0.19,
    "ref_weight_kg": 60,
    "threshold": 0.9,
    "seed": 20261212,
    "source_file": "data/processed/params.json",
    "portion_multipliers": {
      "small": 0.75,
      "medium": 1.0,
      "large": 1.25
    }
  },
  "foods": [
    {
      "id": "chicken_cutlet",
      "name": "雞排（生雞腿肉）",
      "source_name": "雞排（生雞腿肉）",
      "serving_g": 113.0,
      "kcal_per_100g": 203.4,
      "kcal_cv": 0.3174,
      "n_samples": 2,
      "portion_assumed": false,
      "note": "肉雞雞腿；資料為生肉未油炸"
    },
    {
      "id": "peanuts",
      "name": "油炸花生仁",
      "source_name": "油炸花生仁",
      "serving_g": 150.0,
      "kcal_per_100g": 623.2,
      "kcal_cv": 0.0421,
      "n_samples": 2,
      "portion_assumed": false,
      "note": "常見下酒宵夜"
    },
    {
      "id": "scallion_pancake",
      "name": "蔥油餅",
      "source_name": "蔥油餅",
      "serving_g": 105.0,
      "kcal_per_100g": 258.3,
      "kcal_cv": 0.4531,
      "n_samples": 2,
      "portion_assumed": false,
      "note": "冷凍包裝；未煎"
    },
    {
      "id": "meat_bun",
      "name": "肉包",
      "source_name": "肉包",
      "serving_g": 71.0,
      "kcal_per_100g": 266.0,
      "kcal_cv": 0.1032,
      "n_samples": 2,
      "portion_assumed": false,
      "note": "冷凍豬肉包子；未蒸"
    },
    {
      "id": "braised_egg_white",
      "name": "滷蛋白",
      "source_name": "滷蛋白",
      "serving_g": 32.0,
      "kcal_per_100g": 87.0,
      "kcal_cv": 0.0046,
      "n_samples": 2,
      "portion_assumed": false,
      "note": "宵夜常見吃法為滷蛋白；平均值"
    },
    {
      "id": "bubble_tea",
      "name": "珍珠奶茶",
      "source_name": "珍珠奶茶",
      "serving_g": 251.0,
      "kcal_per_100g": 75.5,
      "kcal_cv": 0.2814,
      "n_samples": 4,
      "portion_assumed": false,
      "note": "去冰微糖"
    }
  ],
  "exercises": [
    {
      "id": "walk_brisk",
      "name": "快走",
      "met": 4.8,
      "code": "17200",
      "pace": "3.5–3.9 mph（約 5.6–6.3 km/h），平地"
    },
    {
      "id": "jog",
      "name": "慢跑",
      "met": 7.5,
      "code": "12020",
      "pace": "jogging, general，自選配速"
    },
    {
      "id": "bike_leisure",
      "name": "騎腳踏車",
      "met": 4.0,
      "code": "01010",
      "pace": "< 10 mph（< 16 km/h），休閒"
    },
    {
      "id": "badminton",
      "name": "羽球",
      "met": 5.5,
      "code": "15030",
      "pace": "休閒單打或雙打"
    }
  ]
};
