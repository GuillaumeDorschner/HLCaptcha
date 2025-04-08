# Data Example

I will discribe all the data json encountered in the project. For everything in intercation with thte server it need the cookie with sessionid and csrftoken, we will need to create a user speciallyt for the clearning of the data and also the regitering of the data so creataon of login as `server` user.

# Others

Clear all notations

```
curl -X POST "http://localhost:8080/api/dm/actions?id=delete_tasks_annotations&tabID=1&project=1" \
     -H "User-Agent: Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:129.0) Gecko/20100101 Firefox/129.0" \
     -H "Accept: */*" \
     -H "Accept-Language: en-US,en;q=0.5" \
     -H "Accept-Encoding: gzip, deflate, br, zstd" \
     -H "Content-Type: application/json" \
     -H "Referer: http://localhost:8080/projects/1/data?tab=1" \
     -H "Origin: http://localhost:8080" \
     -H "Sec-Fetch-Dest: empty" \
     -H "Sec-Fetch-Mode: same-origin" \
     -H "Sec-Fetch-Site: same-origin" \
     -H "Connection: keep-alive" \
     -H "Cookie: sessionid=.eJxVj0luhDAQRe_idYPKA7hgmX3OgMplG5xGdguDlEG5eyDqTS__UO-rfsSRvBiFBiNj71xDYIfGGAsNMnMTYscKB9N7jeImVqr7tJY5ZTFKq1FrCQZa6LCTqG5iomNfpqOGbfrHSvHiOeJ7yFfgPyjPpeWS9y259qq0z7S278WH9e3ZfQEsVJfzurcmKm2lY8PaD0H1HgN5q6ySly3ZWo8UVQ-gMHaGCVGSYx86lCae0LLNlNM37ank6XE_3zmHaqj10uHzkbYvMRqtAOD3DxLDWx0:1tetXm:0rP05mySWsMOjMU1HpXlcQHkE1uFV2VAAqRRVEvPD00; csrftoken=C5omru1YQVLwKGjvTOITImC2AEFTZNyD; _ga_Z4KXEBY4VP=GS1.1.1738331005.3.1.1738331040.25.0.0; _ga=GA1.1.1871887760.1738076628; heidi_ignored_tips:projectCreation=true" \
     -d '{"ordering":[],"selectedItems":{"all":true,"excluded":[]},"filters":{"conjunction":"and","items":[]},"project":"1"}'
```

Example

```wireshark
POST /api/tasks/4/drafts?project=1 HTTP/1.1
Host: localhost:8080
User-Agent: Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:129.0) Gecko/20100101 Firefox/129.0
Accept: */*
Accept-Language: en-US,en;q=0.5
Accept-Encoding: gzip, deflate, br, zstd
Content-Type: application/json
Content-Length: 754
Referer: http://localhost:8080/projects/1/data?tab=1&labeling=1
baggage: sentry-environment=production,sentry-release=1.15.0,sentry-public_key=5f51920ff82a4675a495870244869c6b,sentry-trace_id=bd38da8bdd2e4790bd871fcd593ef0d3,sentry-sample_rate=0.25,sentry-transaction=%2Fprojects%2F%3Aid(%5Cd%2B)%2Fdata,sentry-sampled=false
sentry-trace: bd38da8bdd2e4790bd871fcd593ef0d3-b59da90fcd19a1e1-0
Origin: http://localhost:8080
Sec-Fetch-Dest: empty
Sec-Fetch-Mode: same-origin
Sec-Fetch-Site: same-origin
Connection: keep-alive
Cookie: sessionid=.eJxVj0luhDAQRe_idYPKA7hgmX3OgMplG5xGdguDlEG5eyDqTS__UO-rfsSRvBiFBiNj71xDYIfGGAsNMnMTYscKB9N7jeImVqr7tJY5ZTFKq1FrCQZa6LCTqG5iomNfpqOGbfrHSvHiOeJ7yFfgPyjPpeWS9y259qq0z7S278WH9e3ZfQEsVJfzurcmKm2lY8PaD0H1HgN5q6ySly3ZWo8UVQ-gMHaGCVGSYx86lCae0LLNlNM37ank6XE_3zmHaqj10uHzkbYvMRqtAOD3DxLDWx0:1tetLx:7fH2_g_P0R0tC-tCjCycspQD2TgJq-V8pSph8sHnH0Y; csrftoken=C5omru1YQVLwKGjvTOITImC2AEFTZNyD; _ga_Z4KXEBY4VP=GS1.1.1738331005.3.1.1738331040.25.0.0; _ga=GA1.1.1871887760.1738076628; heidi_ignored_tips:projectCreation=true
Priority: u=4

{"lead_time":16.482,"result":[{"original_width":194,"original_height":259,"image_rotation":0,"value":{"x":13.47766323024055,"y":18,"width":83.15463917525771,"height":34.38095238095239,"rotation":0,"rectanglelabels":["Cat"]},"id":"P9xkZG_b0f","from_name":"label","to_name":"image","type":"rectanglelabels","origin":"manual"},{"original_width":194,"original_height":259,"image_rotation":0,"value":{"x":24.92096219931271,"y":64.85714285714286,"width":73.49140893470789,"height":10.095238095238088,"rotation":0,"rectanglelabels":["Other"]},"id":"axw-OaO6vw","from_name":"label","to_name":"image","type":"rectanglelabels","origin":"manual"}],"draft_id":0,"parent_prediction":null,"parent_annotation":null,"started_at":"2025-02-03T10:06:53.123Z","project":"1"}
```

don't use update

go get the id task in `PATCH /api/annotations/4?taskID=4&project=1 HTTP/1.1`

# computer vision

Semantic Segmentation with Polygons

```json
{
  "lead_time": 5.863,
  "result": [],
  "draft_id": 0,
  "parent_prediction": null,
  "parent_annotation": null,
  "started_at": "2025-02-04T12:22:43.945Z",
  "unique_id": "f2bd81bf-11c0-4322-b00f-4cd7f8bacf37",
  "project": "2"
}
```

Semantic Segmentation with Masks
The rle is trunckated to much data

```json
{
  "lead_time": 18.748,
  "result": [
    {
      "original_width": 225,
      "original_height": 224,
      "image_rotation": 0,
      "value": {
        "format": "rle",
        "rle": [
          0, 3, 19, 128, 57, 27, 255, 72, 119, 0, 141, 150, 52, 174, 6, 6, 107, 127, 241, 207, 198, 7, 24, 4, 101, 17,
          254, 71, 255, 31, 124, 99, 92, 13, 92, 2, 53, 120, 252, 231, 255, 143, 54, 51, 40, 237, 167, 255, 141, 131,
          129, 175, 128, 70, 83, 30, 36, 255, 241, 254, 207, 255, 29, 63, 3, 107, 0, 142, 90, 223, 252, 125, 177, 140,
          112, 54, 240, 8, 218, 39, 255, 141, 127, 129, 187, 128, 70, 23, 25, 151, 2, 27, 0
        ],
        "brushlabels": ["Car"]
      },
      "id": "Z3xDgoYd3A",
      "from_name": "tag",
      "to_name": "image",
      "type": "brushlabels",
      "origin": "manual"
    }
  ],
  "draft_id": 0,
  "parent_prediction": null,
  "parent_annotation": null,
  "started_at": "2025-02-04T12:27:54.548Z",
  "unique_id": "757c14f8-67aa-4f84-939f-d9c841a6389c",
  "project": "2"
}
```

Object Detection with Bounding Boxes -----------------

```json
{
  "lead_time": 16.482,
  "result": [
    {
      "original_width": 194,
      "original_height": 259,
      "image_rotation": 0,
      "value": {
        "x": 13.47766323024055,
        "y": 18,
        "width": 83.15463917525771,
        "height": 34.38095238095239,
        "rotation": 0,
        "rectanglelabels": ["Cat"]
      },
      "id": "P9xkZG_b0f",
      "from_name": "label",
      "to_name": "image",
      "type": "rectanglelabels",
      "origin": "manual"
    },
    {
      "original_width": 194,
      "original_height": 259,
      "image_rotation": 0,
      "value": {
        "x": 24.92096219931271,
        "y": 64.85714285714286,
        "width": 73.49140893470789,
        "height": 10.095238095238088,
        "rotation": 0,
        "rectanglelabels": ["Other"]
      },
      "id": "axw-OaO6vw",
      "from_name": "label",
      "to_name": "image",
      "type": "rectanglelabels",
      "origin": "manual"
    }
  ],
  "draft_id": 0,
  "parent_prediction": null,
  "parent_annotation": null,
  "started_at": "2025-02-03T10:06:53.123Z",
  "project": "1"
}
```

Keypoint Labeling
Image Captioning ------
Image Classification
Multi-page document annotation
Optical Character Recognition
Inventory Tracking
Visual Genome
Visual Question Answering

# Audio

Question Answering
Text Classification
Named Entity Recognition
Taxonomy
Relation Extraction
Text Summarization
Machine Translation

# natural language processing

Conversational Analysis
Automatic Speech Recognition using Segments
Speaker Segmentation
Signal Quality Detection
Automatic Speech Recognition
Speech Transcription
Sound Event Detection
Intent Classification

# videos

Video Timeline Segmentation
Video Object Tracking
Video Classification
