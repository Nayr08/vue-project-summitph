# GPX File Naming Guide for TrailQuest

## How GPX Files Are Named Automatically

When a user clicks "See Trail" on a mountain, the app automatically converts the trail name to a GPX filename using this formula:

**Trail Name → GPX Filename**

1. Convert to lowercase
2. Replace "Mt. " with "mt"
3. Remove all spaces
4. Remove special characters
5. Add `.gpx` extension

## Examples

| Trail Name in Database | GPX Filename | Location |
|---|---|---|
| Mt. Apo | `mtapo.gpx` | `/public/gpx/mtapo.gpx` ✅ |
| Mt. Pulag | `mtpulag.gpx` | `/public/gpx/mtpulag.gpx` ✅ |
| Mt. Kitanglad | `mtkitanglad.gpx` | `/public/gpx/mtkitanglad.gpx` ✅ |
| Mt. Tabayoc | `mttabayoc.gpx` | `/public/gpx/mttabayoc.gpx` |
| Mt. Kalatungan | `mtkalatungan.gpx` | `/public/gpx/mtkalatungan.gpx` |
| Mt. Piapayungan | `mtpiapayungan.gpx` | `/public/gpx/mtpiapayungan.gpx` |
| Mt. Ragang | `mtragang.gpx` | `/public/gpx/mtragang.gpx` |
| Mt. Maagnaw | `mtmaagnaw.gpx` | `/public/gpx/mtmaagnaw.gpx` |
| Mt. Timbak | `mttimbak.gpx` | `/public/gpx/mttimbak.gpx` |
| Mt. Pulau | `mtpulau.gpx` | `/public/gpx/mtpulau.gpx` |
| Mt. Dulang-Dulang | `mtdulangdulang.gpx` | `/public/gpx/mtdulangdulang.gpx` |

## How to Add New Trails in the Future

### Step 1: Add Mountain to Supabase
- Go to your admin panel
- Add new mountain with exact name: `Mt. [Mountain Name]`
- **IMPORTANT**: Use "Mt. " prefix (with period and space)
- Example: "Mt. Risser", "Mt. Samat", etc.

### Step 2: Create GPX File
- Create a `.gpx` file with trail track points (lat/lon/elevation)
- Name it according to the conversion rule
- Save to `/public/gpx/` folder

### Step 3: Done!
- The app will automatically match the trail name to the GPX file
- No coding needed!

## GPX File Format

Minimal valid GPX structure:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="TrailQuest" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata>
    <name>Trail Name</name>
    <desc>Description</desc>
  </metadata>
  <trk>
    <name>Trail Name</name>
    <trkseg>
      <trkpt lat="13.1234" lon="123.5678"><ele>1000</ele></trkpt>
      <trkpt lat="13.1235" lon="123.5679"><ele>1100</ele></trkpt>
      <trkpt lat="13.1236" lon="123.5680"><ele>1200</ele></trkpt>
    </trkseg>
  </trk>
</gpx>
```

**Required:**
- `<gpx>` root element
- `<trk>` track element
- `<trkseg>` track segment
- `<trkpt>` track points with `lat` and `lon` attributes
- `<ele>` elevation (in meters)

## Current GPX Files Created

✅ `mtapo.gpx` - Mt. Apo
✅ `mtpulag.gpx` - Mt. Pulag
✅ `mtkitanglad.gpx` - Mt. Kitanglad

## Naming Conversion Logic (Code Reference)

```javascript
getGPXFileName(trailName) {
    const fileName = trailName
        .toLowerCase()                    // "Mt. Apo" → "mt. apo"
        .replace(/mt\.\s+/g, 'mt')       // "mt. apo" → "mtapo"
        .replace(/\s+/g, '')              // remove spaces
        .replace(/[^a-z0-9]/g, '')        // remove special chars
        + '.gpx';
    return fileName;  // "mtapo.gpx"
}
```

## Troubleshooting

**GPX not loading?**
1. Check trail name in Supabase matches exactly (case insensitive)
2. Verify GPX filename is correct using conversion rules above
3. Check GPX is valid XML (use online validator)
4. Ensure file is in `/public/gpx/` folder
5. Check browser console for error messages

**Trail name has special characters?**
- "Mt. Taal-Volcano" → `mtaalvolcano.gpx` (hyphen removed)
- "Mt. Mary's Peak" → `mtmaryspe ak.gpx` (apostrophe removed, becomes "mtmarys peak" then "mtmarys peak")

Best practice: Use simple mountain names without special characters!
