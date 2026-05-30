namespace BatchRename.Models;

public enum RuleType
{
    Sequence,
    Replace,
    Delete,
    Regex,
    CaseConvert,
    DateTime,
    Metadata
}

public enum CaseType
{
    Upper,
    Lower,
    Title,
    Capitalize,
    Toggle
}

public enum SequencePosition
{
    Prefix,
    Suffix,
    Insert
}

public enum DateTimeFormat
{
    Custom,
    yyyyMMdd,
    yyyy_MM_dd,
    yyyyMMddHHmmss,
    FileTime
}

public enum MetadataType
{
    EXIF_DateTaken,
    EXIF_CameraModel,
    EXIF_Lens,
    MP3_Title,
    MP3_Artist,
    MP3_Album,
    MP3_Year,
    MP3_Track,
    MP3_Genre
}
