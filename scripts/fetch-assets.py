"""Download the demo's locally served Unsplash photographs."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import subprocess

photos = {
    "group-travel": "1768899348646-c36a7ababe34",
    "group-steps": "1744320911030-1ab998d994d7",
    "group-city": "1761435763578-bddab4eb7686",
    "group-field": "1760638261623-eec3bc721fdb",
    "group-sunset": "1760637627644-21a07fb5353a",
    "couple-walk": "1641938567172-7cc5f67e5d2a",
    "outdoor-man": "1670272504471-61a632484750",
    "beach-couple": "1769540209420-f137f98194e8",
    "mountain-woman": "1683130461729-9b91e65b6997",
    "field-portrait": "1549043671-1e4550948355",
    "street-couple": "1672707162462-bf3f37ad1c6c",
    "coast-couple": "1789758612586-7c0a2cdb8ac4",
    "autumn-portrait": "1630359965839-9a13f4a80058",
    "travel-hiker": "1670837301082-87c8561b12f3",
    "field-camera": "1624051020000-0c096892656a",
    "profile-portrait": "1676139710542-d64126b3b6fa",
    "sunset-hiker": "1510886390092-69b31d257885",
    "hilltop": "1762368229295-81f2742fb8a5",
    "rock-sunset": "1610618292211-c542bd811f89",
    "heritage": "1477587458883-47145ed94245",
    "banner-mountains": "1506905925346-21bda4d32df4",
    "pose17": "1524504388940-b1c1722653e1",
    "pose18": "1531123897727-8f129e1688ce",
    "pose19": "1517841905240-472988babdf9",
    "pose20": "1516589178581-6cd7833ae3b2",
    "pose21": "1522673607200-164d1b6ce486",
    "pose22": "1511895426328-dc8714191300",
    "pose23": "1500648767791-00dcc994a43e",
    "pose24": "1534528741775-53994a69daeb",
    "pose25": "1529139574466-a303027c1d8b",
    "pose26": "1524250502761-1ac6f2e30d43",
    "pose27": "1507003211169-0a1dd7228f2d",
    "pose28": "1529626455594-4ff0802cfb7e",
    "pose29": "1488426862026-3ee34a7d66df",
    "pose30": "1534751516642-a1af1ef26a56",
    "pose31": "1526510747491-58f928ec870f",
    "pose32": "1539571696357-5a69c17a67c6",
    "summit": "1464278533981-50106e6176b1",
    "peaks": "1454496522488-7a8e488e8606",
    "golden-peaks": "1506905925346-21bda4d32df4",
    "horizon": "1470071459604-3b5ec3a7fe05",
    "portrait-man": "1506794778202-cad84cf45f1d",
    "portrait-glasses": "1535713875002-d1d0cf377fde",
    "man": "1521119989659-a83eee488004",
    "palace": "1599661046827-dacff0c0f09a",
    "hawa": "1524231757912-21f4fe3a7200",
    "pose01": "1506794778202-cad84cf45f1d",
    "pose02": "1524250502761-1ac6f2e30d43",
    "pose03": "1526510747491-58f928ec870f",
    "pose04": "1539571696357-5a69c17a67c6",
    "pose05": "1508214751196-bcfd4ca60f91",
    "pose06": "1507003211169-0a1dd7228f2d",
    "pose07": "1529626455594-4ff0802cfb7e",
    "pose08": "1529139574466-a303027c1d8b",
    "pose09": "1519741497674-611481863552",
    "pose10": "1529156069898-49953e39b3ac",
    "pose11": "1488426862026-3ee34a7d66df",
    "pose12": "1534751516642-a1af1ef26a56",
    "pose14": "1524504388940-b1c1722653e1",
    "pose15": "1517841905240-472988babdf9",
    "pose16": "1500648767791-00dcc994a43e",
    "hero": "1500530855697-b586d89ba3ee",
    "sunrise": "1470252649378-9c29740c9fa8",
    "alpine": "1469474968028-56623f02e42e",
    "lake": "1501785888041-af3ef285b470",
    "lakehouse": "1470770841072-f978cf4d019e",
    "forest": "1441974231531-c6227db76b6e",
    "flowers": "1490750967868-88aa4486c946",
    "desert": "1500534314209-a25ddb2bd429",
    "city": "1519501025264-65ba15a82390",
    "jaipur": "1599661046289-e31897846e41",
    "taj": "1524492412937-b28074a5d7da",
    "camera": "1516035069371-29a1b244cc32",
    "avatar": "1500648767791-00dcc994a43e",
    "portrait": "1534528741775-53994a69daeb",
    "fashion": "1529139574466-a303027c1d8b",
    "woman": "1524504388940-b1c1722653e1",
    "smile": "1517841905240-472988babdf9",
    "studio": "1531123897727-8f129e1688ce",
    "couple": "1522673607200-164d1b6ce486",
    "together": "1516589178581-6cd7833ae3b2",
    "friends": "1511895426328-dc8714191300",
    "street": "1449824913935-59a10b8d2000",
    "beach": "1473116763249-2faaef81ccda",
    "cafe": "1501339847302-ac426a4a7cbb",
    "garden": "1416879595882-3373a0480b5b",
    "sunset": "1500534623283-312aade485b7",
    "palms": "1507525428034-b723cf961d3e",
    "night": "1519608487953-e999c86e7455",
    "road": "1477959858617-67f85cf4f1df",
    "hiker": "1551632811-561732d1e306",
    "mountain-sunset": "1464822759023-fed622ff2c3b",
}
folder = Path("public/images")
folder.mkdir(parents=True, exist_ok=True)
def fetch(item):
    name, ident = item
    target = folder / (name + ".jpg")
    if target.exists():
        return name + " exists"
    width = 1800 if name == "hero" else 900
    url = f"https://images.unsplash.com/photo-{ident}?auto=format&fit=crop&w={width}&q=82"
    try:
        subprocess.run(["curl", "-fLsS", "--max-time", "60", url, "-o", str(target)], check=True)
        return name + " ok"
    except Exception as error:
        return name + " " + str(error)
with ThreadPoolExecutor(max_workers=8) as pool:
    print("\n".join(pool.map(fetch, photos.items())))
