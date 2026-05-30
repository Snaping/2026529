using BatchRename.Models;

namespace BatchRename.Services;

public class FileLoader
{
    private readonly MetadataReader _metadataReader = new();

    public List<FileItem> LoadFiles(IEnumerable<string> paths, bool loadMetadata = true)
    {
        var files = new List<FileItem>();
        int index = 0;

        foreach (var path in paths)
        {
            try
            {
                if (Directory.Exists(path))
                {
                    var dirFiles = Directory.GetFiles(path, "*.*", SearchOption.TopDirectoryOnly);
                    foreach (var filePath in dirFiles)
                    {
                        files.Add(CreateFileItem(filePath, index++, loadMetadata));
                    }
                }
                else if (File.Exists(path))
                {
                    files.Add(CreateFileItem(path, index++, loadMetadata));
                }
            }
            catch
            {
            }
        }

        return files;
    }

    private FileItem CreateFileItem(string filePath, int index, bool loadMetadata)
    {
        var fileInfo = new FileInfo(filePath);
        var item = new FileItem
        {
            OriginalPath = filePath,
            OriginalName = fileInfo.Name,
            OriginalNameWithoutExt = Path.GetFileNameWithoutExtension(fileInfo.Name),
            Extension = fileInfo.Extension,
            NewName = fileInfo.Name,
            NewPath = filePath,
            Size = fileInfo.Length,
            ModifiedTime = fileInfo.LastWriteTime,
            CreatedTime = fileInfo.CreationTime,
            Index = index
        };

        if (loadMetadata)
        {
            item.Metadata = _metadataReader.ReadMetadata(filePath);
        }

        return item;
    }
}
