import pytest

from src.ground_truth import ObjectDetection


class MockLogger:
    """Mock logger to prevent real logging in tests."""
    def error(self, msg):
        print(f"MockLogger ERROR: {msg}")

@pytest.fixture
def ground_truth_instance():
    """Creates an ObjectDetection instance with a mock logger."""
    return ObjectDetection(logger=MockLogger())

@pytest.fixture
def sample_annotations_gt():
    """Mock ground truth annotations."""
    mock_data = {
        "result": [
            {
            "original_width": 300,
            "original_height": 168,
            "image_rotation": 0,
            "value": {
                "x": 23.145038167938935,
                "y": 21.864776444929117,
                "width": 54.9618320610687,
                "height": 76.7175572519084,
                "center": [50.62595419847329, 60.22355507088332],
                "rotation": 0,
                "rectanglelabels": ["Cat"]
            },
            "from_name": "label",
            "to_name": "image",
            "type": "rectanglelabels",
            "origin": "groundtruth"
            }
        ],
        "started_at": "2025-03-05T10:37:31.875790Z",
        "project": "1"
    }

    return mock_data

@pytest.fixture
def sample_test1():
    """Mock test1 annotations."""
    mock_data = {
        "result": [
            {
            "original_width": 300,
            "original_height": 168,
            "image_rotation": 0,
            "value": {
                "x": 23.145038167938935,
                "y": 21.646673936750272,
                "width": 54.9618320610687,
                "height": 76.7175572519084,
                "rotation": 0,
                "rectanglelabels": ["Cat"]
            },
            "from_name": "label",
            "to_name": "image",
            "type": "rectanglelabels",
            "origin": "groundtruth"
            }
        ],
        "started_at": "2025-03-04T10:17:12.219990Z",
        "project": "1"
    }

    return mock_data

@pytest.fixture
def sample_test2():
    """Mock test2 annotations."""
    mock_data = {
        "lead_time": 11247.206,
        "result": [
            {
            "original_width": 300,
            "original_height": 168,
            "image_rotation": 0,
            "value": {
                "x": 19.358778625954198,
                "y": 14.067611777535442,
                "width": 66.19847328244275,
                "height": 85.60523446019629,
                "rotation": 0,
                "rectanglelabels": ["Cat"]
            },
            "id": "Ke_CW_Y2HU",
            "from_name": "label",
            "to_name": "image",
            "type": "rectanglelabels",
            "origin": "manual"
            }
        ],
        "draft_id": 0,
        "parent_prediction": None,
        "parent_annotation": None,
        "started_at": "2025-03-04T13:03:35.256Z",
        "project": "1"
    }

    return mock_data

@pytest.fixture
def sample_test3():
    """Mock test3 annotations (expected to fail)."""
    mock_data = {
        "lead_time": 7.477,
        "result": [
            {
            "original_width": 300,
            "original_height": 168,
            "image_rotation": 0,
            "value": {
                "x": 31.02290076335878,
                "y": 38.6041439476554,
                "width": 41.09923664122138,
                "height": 48.20065430752453,
                "rotation": 0,
                "rectanglelabels": ["Cat"]
            },
            "id": "ILcgjQROpG",
            "from_name": "label",
            "to_name": "image",
            "type": "rectanglelabels",
            "origin": "manual"
            }
        ],
        "draft_id": 0,
        "parent_prediction": None,
        "parent_annotation": None,
        "started_at": "2025-03-04T16:12:40.235Z",
        "project": "1"
    }

    return mock_data

@pytest.fixture
def sample_test4():
    """Mock test4 annotations."""
    mock_data = {
        "lead_time": 9.127,
        "result": [
            {
            "original_width": 300,
            "original_height": 168,
            "image_rotation": 0,
            "value": {
                "x": 28.091603053435115,
                "y": 33.69683751363141,
                "width": 47.14503816793893,
                "height": 61.50490730643402,
                "rotation": 0,
                "rectanglelabels": ["Cat"]
            },
            "id": "vpRdA_YdCw",
            "from_name": "label",
            "to_name": "image",
            "type": "rectanglelabels",
            "origin": "manual"
            }
        ],
        "draft_id": 0,
        "parent_prediction": None,
        "parent_annotation": None,
        "started_at": "2025-03-05T15:31:04.511Z",
        "project": "1"
    }
    return mock_data


@pytest.fixture
def sample_anno_for_gt():
    """Mock test4 annotations."""
    mock_data = [
        {
            "lead_time": 13.548,
            "result": [
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 18.68702290076336,
                "y": 18.647764449291166,
                "width": 60.03053435114504,
                "height": 80.04362050163576,
                "rotation": 0,
                "rectanglelabels": ["Cat"]
                },
                "id": "NRYYvZCZeh",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            }
            ],
            "draft_id": 0,
            "parent_prediction": None,
            "parent_annotation": None,
            "started_at": "2025-02-28T12:47:11.480Z",
            "project": "1"
        },
        {
            "lead_time": 10.855,
            "result": [
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 23.572519083969464,
                "y": 25.954198473282442,
                "width": 53.98473282442748,
                "height": 72.3009814612868,
                "rotation": 0,
                "rectanglelabels": ["Cat"]
                },
                "id": "NQYhPc4Z4k",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            }
            ],
            "draft_id": 0,
            "parent_prediction": None,
            "parent_annotation": None,
            "started_at": "2025-02-28T12:48:02.841Z",
            "project": "1"
        },
        {
            "lead_time": 8.489,
            "result": [
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 23.755725190839694,
                "y": 26.49945474372955,
                "width": 54.106870229007626,
                "height": 71.42857142857144,
                "rotation": 0,
                "rectanglelabels": ["Cat"]
                },
                "id": "3C6XK7udaK",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            }
            ],
            "draft_id": 0,
            "parent_prediction": None,
            "parent_annotation": None,
            "started_at": "2025-02-28T12:49:34.542Z",
            "project": "1"
        },
        {
            "lead_time": 8.135,
            "result": [
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 21.740458015267176,
                "y": 16.793893129770993,
                "width": 57.2824427480916,
                "height": 81.24318429661942,
                "rotation": 0,
                "rectanglelabels": ["Cat"]
                },
                "id": "I-dbqhR2PU",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            }
            ],
            "draft_id": 0,
            "parent_prediction": None,
            "parent_annotation": None,
            "started_at": "2025-02-28T12:51:57.061Z",
            "project": "1"
        },
        {
            "lead_time": 13.636,
            "result": [
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 24.549618320610687,
                "y": 28.898582333696837,
                "width": 50.25954198473282,
                "height": 63.24972737186478,
                "rotation": 0,
                "rectanglelabels": ["Cat"]
                },
                "id": "-ydr75mTlb",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            }
            ],
            "draft_id": 18,
            "parent_prediction": None,
            "parent_annotation": None,
            "started_at": "2025-02-28T12:55:09.978Z",
            "project": "1"
        },
        {
            "lead_time": 5.887,
            "result": [
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 23.51145038167939,
                "y": 24.318429661941114,
                "width": 56.30534351145038,
                "height": 74.37295528898582,
                "rotation": 0,
                "rectanglelabels": ["Cat"]
                },
                "id": "Xnpbvg0yhp",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            }
            ],
            "draft_id": 0,
            "parent_prediction": None,
            "parent_annotation": None,
            "started_at": "2025-02-28T13:00:36.964Z",
            "project": "1"
        },
        {
            "lead_time": 14.117,
            "result": [
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 22.65648854961832,
                "y": 20.283533260632495,
                "width": 54.90076335877863,
                "height": 77.86259541984734,
                "rotation": 0,
                "rectanglelabels": ["Cat"]
                },
                "id": "73AGnCmswK",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            }
            ],
            "draft_id": 0,
            "parent_prediction": None,
            "parent_annotation": None,
            "started_at": "2025-02-28T13:01:11.770Z",
            "project": "1"
        },
        {
            "lead_time": 16.055,
            "result": [
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 22.83969465648855,
                "y": 16.90294438386041,
                "width": 55.02290076335878,
                "height": 81.13413304253,
                "rotation": 0,
                "rectanglelabels": ["Cat"]
                },
                "id": "ANrfKtTNk3",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            }
            ],
            "draft_id": 19,
            "parent_prediction": None,
            "parent_annotation": None,
            "started_at": "2025-02-28T13:01:46.172Z",
            "project": "1"
        },
        {
            "lead_time": 6.285,
            "result": [
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 21.61832061068702,
                "y": 20.719738276990185,
                "width": 58.01526717557252,
                "height": 78.18974918211559,
                "rotation": 0,
                "rectanglelabels": ["Cat"]
                },
                "id": "_enniEgRfV",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            }
            ],
            "draft_id": 0,
            "parent_prediction": None,
            "parent_annotation": None,
            "started_at": "2025-02-28T13:02:23.591Z",
            "project": "1"
        },
        {
            "lead_time": 6.285,
            "result": [
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 21.61832061068702,
                "y": 20.719738276990185,
                "width": 58.01526717557252,
                "height": 78.18974918211559,
                "rotation": 0,
                "rectanglelabels": ["Cat"]
                },
                "id": "_enniEgRfV",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            }
            ],
            "draft_id": 0,
            "parent_prediction": None,
            "parent_annotation": None,
            "started_at": "2025-02-28T13:02:23.591Z",
            "project": "1"
        },
        {
            "lead_time": 9.855,
            "result": [
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 24.061068702290076,
                "y": 27.044711014176663,
                "width": 50.137404580152676,
                "height": 68.15703380588877,
                "rotation": 0,
                "rectanglelabels": ["Cat"]
                },
                "id": "dS9IYAyS2X",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            }
            ],
            "draft_id": 0,
            "parent_prediction": None,
            "parent_annotation": None,
            "started_at": "2025-02-28T13:03:59.280Z",
            "project": "1"
        },
        {
            "lead_time": 6.489,
            "result": [
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 23.450381679389313,
                "y": 22.900763358778626,
                "width": 54.412213740458014,
                "height": 75.79062159214831,
                "rotation": 0,
                "rectanglelabels": ["Cat"]
                },
                "id": "m5Y4HnxaaP",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            }
            ],
            "draft_id": 0,
            "parent_prediction": None,
            "parent_annotation": None,
            "started_at": "2025-02-28T13:05:28.314Z",
            "project": "1"
        },
        {
            "lead_time": 6.615,
            "result": [
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 20.82442748091603,
                "y": 20.828789531079607,
                "width": 56.67175572519085,
                "height": 77.64449291166848,
                "rotation": 0,
                "rectanglelabels": ["Cat"]
                },
                "id": "2FKBjpPxkN",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            }
            ],
            "draft_id": 0,
            "parent_prediction": None,
            "parent_annotation": None,
            "started_at": "2025-02-28T13:05:55.664Z",
            "project": "1"
        },
        {
            "lead_time": 5.932,
            "result": [
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 4.9465648854961835,
                "y": 1.9629225736095965,
                "width": 94.22900763358778,
                "height": 98.0370774263904,
                "rotation": 0,
                "rectanglelabels": ["Cat"]
                },
                "id": "xZfBNxZqV1",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            }
            ],
            "draft_id": 0,
            "parent_prediction": None,
            "parent_annotation": None,
            "started_at": "2025-02-28T12:48:57.732Z",
            "project": "1"
        },
        {
            "lead_time": 8.489,
            "result": [
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 23.755725190839694,
                "y": 26.49945474372955,
                "width": 54.106870229007626,
                "height": 71.42857142857144,
                "rotation": 0,
                "rectanglelabels": ["Cat"]
                },
                "id": "3C6XK7udaK",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            }
            ],
            "draft_id": 0,
            "parent_prediction": None,
            "parent_annotation": None,
            "started_at": "2025-02-28T12:49:34.542Z",
            "project": "1"
        },
        {
            "lead_time": 8.489,
            "result": [
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 23.755725190839694,
                "y": 26.49945474372955,
                "width": 54.106870229007626,
                "height": 71.42857142857144,
                "rotation": 0,
                "rectanglelabels": ["Cat"]
                },
                "id": "3C6XK7udaK",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            }
            ],
            "draft_id": 0,
            "parent_prediction": None,
            "parent_annotation": None,
            "started_at": "2025-02-28T12:49:34.542Z",
            "project": "1"
        },
        {
            "lead_time": 8.135,
            "result": [
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 21.740458015267176,
                "y": 16.793893129770993,
                "width": 57.2824427480916,
                "height": 81.24318429661942,
                "rotation": 0,
                "rectanglelabels": ["Cat"]
                },
                "id": "I-dbqhR2PU",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            }
            ],
            "draft_id": 0,
            "parent_prediction": None,
            "parent_annotation": None,
            "started_at": "2025-02-28T12:51:57.061Z",
            "project": "1"
        },
        {
            "lead_time": 47.064,
            "result": [
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 32.48854961832061,
                "y": 22.464558342420936,
                "width": 40.977099236641216,
                "height": 36.205016357688116,
                "rotation": 0,
                "rectanglelabels": ["Cat"]
                },
                "id": "NatCG1O8pF",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            },
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 9.770992366412214,
                "y": 32.38822246455834,
                "width": 10.931297709923664,
                "height": 39.47655398037077,
                "rotation": 0,
                "rectanglelabels": ["Pc"]
                },
                "id": "Qq8YCuo9Fb",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            },
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 25.282442748091604,
                "y": 70.01090512540894,
                "width": 72.73282442748092,
                "height": 12.8680479825518,
                "rotation": 0,
                "rectanglelabels": ["Pc"]
                },
                "id": "AwKLfFBbll",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            },
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 3.5419847328244276,
                "y": 15.703380588876772,
                "width": 5.190839694656487,
                "height": 78.08069792802618,
                "rotation": 0,
                "rectanglelabels": ["Cat"]
                },
                "id": "1vl6JhtlgO",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            }
            ],
            "draft_id": 0,
            "parent_prediction": None,
            "parent_annotation": None,
            "started_at": "2025-02-28T12:53:51.465Z",
            "project": "1"
        },
        {
            "lead_time": 5.466,
            "result": [
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 23.69465648854962,
                "y": 27.044711014176663,
                "width": 53.06870229007634,
                "height": 70.33805888767722,
                "rotation": 0,
                "rectanglelabels": ["Pc"]
                },
                "id": "6Uir1H0k_r",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            }
            ],
            "draft_id": 0,
            "parent_prediction": None,
            "parent_annotation": None,
            "started_at": "2025-03-03T14:00:58.961Z",
            "project": "1"
        },
        {
            "lead_time": 120.379,
            "result": [
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 79.2671755725191,
                "y": 14.394765539803714,
                "width": 14.04580152671754,
                "height": 28.789531079607414,
                "rotation": 0,
                "rectanglelabels": ["Pc"]
                },
                "id": "vYlK9HWoZ6",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            }
            ],
            "draft_id": 0,
            "parent_prediction": None,
            "parent_annotation": None,
            "started_at": "2025-03-03T14:01:54.172Z",
            "project": "1"
        },
        {
            "lead_time": 10.487,
            "result": [
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 23.836549375709424,
                "y": 25.42565266742339,
                "width": 53.20317820658343,
                "height": 72.64472190692395,
                "rotation": 0,
                "rectanglelabels": ["Pc"]
                },
                "id": "FsIqYuWKoH",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            },
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 3.4324631101021565,
                "y": 3.291713961407492,
                "width": 15.509648127128264,
                "height": 11.010215664018164,
                "rotation": 0,
                "rectanglelabels": ["Cat"]
                },
                "id": "XDkkr7UXtO",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            }
            ],
            "draft_id": 0,
            "parent_prediction": None,
            "parent_annotation": None,
            "started_at": "2025-03-03T14:05:36.076Z",
            "project": "1"
        },
        {
            "lead_time": 8.628,
            "result": [
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 23.32803632236096,
                "y": 23.609534619750285,
                "width": 20.59477866061294,
                "height": 34.50624290578889,
                "rotation": 0,
                "rectanglelabels": ["Pc"]
                },
                "id": "XiBG2tiG_o",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            },
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 23.32803632236096,
                "y": 23.609534619750285,
                "width": 20.59477866061294,
                "height": 34.50624290578889,
                "rotation": 0,
                "rectanglelabels": ["Pc"]
                },
                "id": "XiBG2tiG_o",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            },
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 23.32803632236096,
                "y": 23.609534619750285,
                "width": 20.59477866061294,
                "height": 34.50624290578889,
                "rotation": 0,
                "rectanglelabels": ["Pc"]
                },
                "id": "XiBG2tiG_o",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            },
            {
                "original_width": 300,
                "original_height": 168,
                "image_rotation": 0,
                "value": {
                "x": 20.976163450624295,
                "y": 24.17707150964813,
                "width": 22.565266742338256,
                "height": 32.576617480136214,
                "rotation": 0,
                "rectanglelabels": ["Cat"]
                },
                "id": "rw60C_JoR1",
                "from_name": "label",
                "to_name": "image",
                "type": "rectanglelabels",
                "origin": "manual"
            }
            ],
            "draft_id": 0,
            "parent_prediction": None,
            "parent_annotation": None,
            "started_at": "2025-03-03T14:08:25.698Z",
            "project": "1"
        }
    ]

    return mock_data


# ----------------------------------------------------------------------------
# General Tests
# ----------------------------------------------------------------------------

@pytest.fixture(params=["sample_test1", "sample_test2", "sample_test3", "sample_test4"])
def sample_tests(request):
    data = request.getfixturevalue(request.param)
    expected_results = {"sample_test1": True, "sample_test2": True, "sample_test3": False, "sample_test4": True}
    return data, expected_results

# def test_compute_gt_structure(ground_truth_instance, sample_annotations_gt):
#     gt_result = ground_truth_instance.compute_gt(sample_annotations_gt)
#     assert isinstance(gt_result, dict)
#     assert "result" in gt_result
#     assert len(gt_result["result"]) > 0

@pytest.mark.parametrize("sample_fixture, expected", [
    ("sample_test1", True),
    ("sample_test2", True),
    ("sample_test3", False),
    ("sample_test4", True)
])
def test_verify_annotations(ground_truth_instance, sample_annotations_gt, request, sample_fixture, expected):
    test_data = request.getfixturevalue(sample_fixture)
    assert ground_truth_instance.verify_annotations(sample_annotations_gt, test_data) is expected

def test_to_dataframe(ground_truth_instance, sample_annotations_gt):
    df = ground_truth_instance._to_dataframe(sample_annotations_gt, annotation_type="verify")
    assert not df.empty
    expected_cols = {"label", "x_min", "y_min", "x_max", "y_max", "width", "height",
                        "center_x", "center_y", "center_x_percent", "center_y_percent",
                        "original_width", "original_height"}
    assert set(df.columns) == expected_cols

def test_clusterise_in_space(ground_truth_instance, sample_annotations_gt):
    pass

def test_filter_labels_per_cluster(ground_truth_instance, sample_annotations_gt):
    pass

def test_compute_iou(ground_truth_instance):
    pass

def test_generate_json():
    pass
