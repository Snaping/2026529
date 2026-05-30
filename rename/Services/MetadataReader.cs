using System.Drawing;
using System.Drawing.Imaging;
using System.Text;
using BatchRename.Models;

namespace BatchRename.Services;

public class MetadataReader
{
    public Dictionary<string, string> ReadMetadata(string filePath)
    {
        var metadata = new Dictionary<string, string>();
        string ext = Path.GetExtension(filePath).ToLower();

        try
        {
            if (ext is ".jpg" or ".jpeg" or ".tiff" or ".png" or ".bmp")
            {
                var exifData = ReadEXIF(filePath);
                foreach (var kvp in exifData)
                {
                    metadata[kvp.Key] = kvp.Value;
                }
            }
            else if (ext == ".mp3")
            {
                var mp3Data = ReadID3(filePath);
                foreach (var kvp in mp3Data)
                {
                    metadata[kvp.Key] = kvp.Value;
                }
            }
        }
        catch
        {
        }

        return metadata;
    }

    private Dictionary<string, string> ReadEXIF(string filePath)
    {
        var result = new Dictionary<string, string>();

        try
        {
            using var image = Image.FromFile(filePath, true);
            
            foreach (var prop in image.PropertyItems)
            {
                switch (prop.Id)
                {
                    case 0x010F:
                        result["EXIF_CameraModel"] = Encoding.UTF8.GetString(prop.Value).TrimEnd('\0');
                        break;
                    case 0x0110:
                        result["EXIF_Lens"] = Encoding.UTF8.GetString(prop.Value).TrimEnd('\0');
                        break;
                    case 0x9003:
                        string dateStr = Encoding.UTF8.GetString(prop.Value).TrimEnd('\0');
                        if (DateTime.TryParseExact(dateStr, "yyyy:MM:dd HH:mm:ss", null,
                            System.Globalization.DateTimeStyles.None, out DateTime dateTaken))
                        {
                            result["EXIF_DateTaken"] = dateTaken.ToString("yyyyMMdd_HHmmss");
                        }
                        break;
                }
            }
        }
        catch
        {
        }

        return result;
    }

    private Dictionary<string, string> ReadID3(string filePath)
    {
        var result = new Dictionary<string, string>();

        try
        {
            using var fs = new FileStream(filePath, FileMode.Open, FileAccess.Read);
            using var reader = new BinaryReader(fs);

            byte[] header = reader.ReadBytes(3);
            if (header[0] == 'I' && header[1] == 'D' && header[2] == '3')
            {
                byte majorVersion = reader.ReadByte();
                reader.ReadByte();
                byte flags = reader.ReadByte();
                int size = ReadSyncSafeInt32(reader);

                long frameStart = fs.Position;
                long frameEnd = frameStart + size;

                while (fs.Position < frameEnd)
                {
                    string frameId = new string(reader.ReadChars(4));
                    if (frameId[0] == 0) break;

                    int frameSize;
                    if (majorVersion == 3)
                        frameSize = reader.ReadByte() << 24 | reader.ReadByte() << 16 |
                                    reader.ReadByte() << 8 | reader.ReadByte();
                    else
                        frameSize = ReadSyncSafeInt32(reader);

                    reader.ReadBytes(2);

                    byte[] frameData = reader.ReadBytes(frameSize);

                    int startIdx = 1;
                    Encoding encoding = frameData[0] switch
                    {
                        1 => Encoding.Unicode,
                        2 => Encoding.BigEndianUnicode,
                        3 => Encoding.UTF8,
                        _ => Encoding.GetEncoding("ISO-8859-1")
                    };

                    if (frameData[0] == 1 || frameData[0] == 2)
                    {
                        if (frameData.Length >= 3 && frameData[1] == 0xFF && frameData[2] == 0xFE)
                            startIdx = 3;
                        else if (frameData.Length >= 3 && frameData[1] == 0xFE && frameData[2] == 0xFF)
                        {
                            encoding = Encoding.BigEndianUnicode;
                            startIdx = 3;
                        }
                    }

                    string value = encoding.GetString(frameData, startIdx, frameData.Length - startIdx).TrimEnd('\0');

                    switch (frameId)
                    {
                        case "TIT2":
                            result["MP3_Title"] = value;
                            break;
                        case "TPE1":
                            result["MP3_Artist"] = value;
                            break;
                        case "TALB":
                            result["MP3_Album"] = value;
                            break;
                        case "TYER":
                        case "TDRC":
                            result["MP3_Year"] = value;
                            break;
                        case "TRCK":
                            result["MP3_Track"] = value;
                            break;
                        case "TCON":
                            result["MP3_Genre"] = value;
                            break;
                    }
                }
            }
            else
            {
                long fileSize = fs.Length;
                if (fileSize >= 128)
                {
                    fs.Seek(-128, SeekOrigin.End);
                    byte[] tagHeader = reader.ReadBytes(3);
                    if (tagHeader[0] == 'T' && tagHeader[1] == 'A' && tagHeader[2] == 'G')
                    {
                        byte[] title = reader.ReadBytes(30);
                        byte[] artist = reader.ReadBytes(30);
                        byte[] album = reader.ReadBytes(30);
                        byte[] year = reader.ReadBytes(4);

                        result["MP3_Title"] = Encoding.GetEncoding("ISO-8859-1").GetString(title).TrimEnd('\0', ' ');
                        result["MP3_Artist"] = Encoding.GetEncoding("ISO-8859-1").GetString(artist).TrimEnd('\0', ' ');
                        result["MP3_Album"] = Encoding.GetEncoding("ISO-8859-1").GetString(album).TrimEnd('\0', ' ');
                        result["MP3_Year"] = Encoding.GetEncoding("ISO-8859-1").GetString(year).TrimEnd('\0', ' ');
                    }
                }
            }
        }
        catch
        {
        }

        return result;
    }

    private int ReadSyncSafeInt32(BinaryReader reader)
    {
        int b1 = reader.ReadByte();
        int b2 = reader.ReadByte();
        int b3 = reader.ReadByte();
        int b4 = reader.ReadByte();
        return (b1 << 21) | (b2 << 14) | (b3 << 7) | b4;
    }
}
