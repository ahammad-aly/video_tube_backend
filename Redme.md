<!-- avatar deteils: {
asset_id: '79e650b235da952e47a2798a30c0037d',
public_id: 'dshcs3ehqxum4duecun5',
version: 1743522443,
version_id: 'ad2cc2e85e485b0aed3ebfa65b0eeb0b',
signature: 'f59ad0e201298a0bde2652d327ad7730d81fa548',
width: 1250,
height: 651,
format: 'jpg',
resource_type: 'image',
created_at: '2025-04-01T15:47:23Z',
tags: [],
bytes: 31219,
type: 'upload',
etag: '6792fcd8ff590e010f652456f1034254',
placeholder: false,
url: 'http://res.cloudinary.com/dyo4pd7a8/image/upload/v1743522443/dshcs3ehqxum4duecun5.jpg',
secure_url: 'https://res.cloudinary.com/dyo4pd7a8/image/upload/v1743522443/dshcs3ehqxum4duecun5.jpg',
asset_folder: '',
display_name: 'dshcs3ehqxum4duecun5',
original_filename: 'bgimg',
api_key: '586821821999565'
}

uploaded video details: {
asset_id: '5801d0a4f1628863cd2f3b1742e12c0d',
public_id: 'heoisdunkswdhi6yjfdo',
version: 1743610691,
version_id: '66596399b86290f047a2b72d4715a718',
signature: '04b4c945210b92eec4d42577d0d60039f8786187',
width: 720,
height: 1600,
format: 'mp4',
resource_type: 'video',
created_at: '2025-04-02T16:18:11Z',
tags: [],
pages: 0,
bytes: 3153705,
type: 'upload',
etag: '80782057d7b7209b7d9ca6bbc94f20b0',
placeholder: false,
url: 'http://res.cloudinary.com/dyo4pd7a8/video/upload/v1743610691/heoisdunkswdhi6yjfdo.mp4',
secure_url: 'https://res.cloudinary.com/dyo4pd7a8/video/upload/v1743610691/heoisdunkswdhi6yjfdo.mp4',
playback_url: 'https://res.cloudinary.com/dyo4pd7a8/video/upload/sp_auto/v1743610691/heoisdunkswdhi6yjfdo.m3u8',
asset_folder: '',
display_name: 'heoisdunkswdhi6yjfdo',
audio: {},
video: {
pix_format: 'yuv420p',
codec: 'h264',
level: 32,
profile: 'High',
bit_rate: '1233276',
time_base: '1/90000'
},
frame_rate: 45000,
bit_rate: 1237373,
duration: 20.389678,
rotation: 0,
original_filename: 'Screenrecording_20241217_095817',
nb_frames: 533,
api_key: '586821821999565'
}

delete details: [
{
asset_id: '1616426fb578381dd6c69a7402f2ae8b',
public_id: 'orbhrhbqk7nktsz2jhun',
format: 'jpg',
version: 1743590452,
resource_type: 'image',
type: 'upload',
created_at: '2025-04-02T10:40:52Z',
bytes: 47265,
width: 774,
height: 1032,
asset_folder: '',
display_name: 'orbhrhbqk7nktsz2jhun',
url: 'http://res.cloudinary.com/dyo4pd7a8/image/upload/v1743590452/orbhrhbqk7nktsz2jhun.jpg',
secure_url: 'https://res.cloudinary.com/dyo4pd7a8/image/upload/v1743590452/orbhrhbqk7nktsz2jhun.jpg'
}
]

cloudinary.v2.api
.delete_resources(['raw_asset1', 'raw_asset2'], { resource_type: 'raw' })
.then(result => console.log(result));

cloudinary.v2.api
.delete_resources(['video1', 'video2'], { resource_type: 'video' })
.then(result => console.log(result)); -->

This is my first Back-End project that created by MERN Stack. If you thing you can add somthing more crazy stuff then send a pull request with the code. Thank you for watch my repo. ✔✌
