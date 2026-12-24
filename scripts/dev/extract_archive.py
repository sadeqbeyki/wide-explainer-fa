"""Extract .rar / .7z / .zip / .tar without any archive tool, through the system libarchive (works in Claude's sandbox where unrar/7z are missing).
   python3 scripts/dev/extract_archive.py <archive> <destination folder>
"""
import ctypes, os, sys
la = ctypes.CDLL('libarchive.so.13')
la.archive_read_new.restype = ctypes.c_void_p
for f in ('archive_read_support_format_all','archive_read_support_filter_all'): getattr(la,f).argtypes=[ctypes.c_void_p]
la.archive_read_open_filename.argtypes=[ctypes.c_void_p,ctypes.c_char_p,ctypes.c_size_t]
la.archive_read_next_header.argtypes=[ctypes.c_void_p,ctypes.POINTER(ctypes.c_void_p)]
la.archive_entry_pathname_utf8.argtypes=[ctypes.c_void_p]; la.archive_entry_pathname_utf8.restype=ctypes.c_char_p
la.archive_entry_pathname.argtypes=[ctypes.c_void_p]; la.archive_entry_pathname.restype=ctypes.c_char_p
la.archive_entry_filetype.argtypes=[ctypes.c_void_p]; la.archive_entry_filetype.restype=ctypes.c_int
la.archive_read_data.argtypes=[ctypes.c_void_p,ctypes.c_void_p,ctypes.c_size_t]; la.archive_read_data.restype=ctypes.c_ssize_t
la.archive_error_string.argtypes=[ctypes.c_void_p]; la.archive_error_string.restype=ctypes.c_char_p
src, dst = sys.argv[1], sys.argv[2]
a = la.archive_read_new(); la.archive_read_support_format_all(a); la.archive_read_support_filter_all(a)
if la.archive_read_open_filename(a, src.encode(), 65536) != 0: print('open failed', la.archive_error_string(a)); sys.exit(1)
e = ctypes.c_void_p(); n=0; errs=0; buf = ctypes.create_string_buffer(1<<20)
while la.archive_read_next_header(a, ctypes.byref(e)) == 0:
    name = (la.archive_entry_pathname_utf8(e) or la.archive_entry_pathname(e)).decode('utf-8','replace').replace('\\','/')
    out = os.path.join(dst, name)
    if la.archive_entry_filetype(e) == 0o040000: os.makedirs(out, exist_ok=True); continue
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out,'wb') as f:
        while True:
            r = la.archive_read_data(a, buf, len(buf))
            if r < 0: errs+=1; print('read error', name, la.archive_error_string(a)); break
            if r == 0: break
            f.write(buf.raw[:r])
    n+=1
print('files extracted:', n, 'errors:', errs)
