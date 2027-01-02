FFmpeg στον browser (ffmpeg.wasm), για τα εργαλεία βίντεο και ήχου.
- @ffmpeg/ffmpeg 0.12.10 (MIT): ffmpeg.js, 814.ffmpeg.js — https://github.com/ffmpegwasm/ffmpeg.wasm
- @ffmpeg/core 0.12.6: ffmpeg-core.js + ffmpeg-core.wasm (σπασμένο σε core.wasm.p00 + core.wasm.p01, ενώνονται με τη σειρά, λόγω ορίου 25 MB ανά αρχείο στο Cloudflare).
  Το core είναι χτισμένο με --enable-gpl (FFmpeg, x264, x265, libvpx, LAME κ.ά.): άδεια GPL-2.0-or-later.
  Πηγαίος κώδικας: https://github.com/ffmpegwasm/ffmpeg.wasm-core (tag v0.12.6-…) και https://ffmpeg.org/download.html , https://code.videolan.org/videolan/x264
Η επεξεργασία γίνεται στη συσκευή του χρήστη· κανένα αρχείο δεν ανεβαίνει σε server.
