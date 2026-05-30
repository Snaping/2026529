using System.Text.Json;
using BatchRename.Models;

namespace BatchRename.Services;

public class SchemeManager
{
    private readonly string _schemesFolder;
    private readonly JsonSerializerOptions _jsonOptions;

    public SchemeManager()
    {
        _schemesFolder = Path.Combine(AppContext.BaseDirectory, "Schemes");
        if (!Directory.Exists(_schemesFolder))
        {
            Directory.CreateDirectory(_schemesFolder);
        }

        _jsonOptions = new JsonSerializerOptions
        {
            WriteIndented = true,
            PropertyNameCaseInsensitive = true,
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        };
    }

    public List<RenameScheme> LoadAllSchemes()
    {
        var schemes = new List<RenameScheme>();

        try
        {
            var files = Directory.GetFiles(_schemesFolder, "*.json");
            foreach (var file in files)
            {
                try
                {
                    string json = File.ReadAllText(file);
                    var scheme = JsonSerializer.Deserialize<RenameScheme>(json, _jsonOptions);
                    if (scheme != null)
                    {
                        schemes.Add(scheme);
                    }
                }
                catch
                {
                }
            }
        }
        catch
        {
        }

        return schemes.OrderBy(s => s.Name).ToList();
    }

    public void SaveScheme(RenameScheme scheme)
    {
        scheme.ModifiedTime = DateTime.Now;
        if (scheme.CreatedTime == default)
        {
            scheme.CreatedTime = DateTime.Now;
        }

        string fileName = $"{scheme.Name}_{DateTime.Now:yyyyMMddHHmmss}.json";
        string filePath = Path.Combine(_schemesFolder, fileName);

        string json = JsonSerializer.Serialize(scheme, _jsonOptions);
        File.WriteAllText(filePath, json);
    }

    public void DeleteScheme(RenameScheme scheme)
    {
        try
        {
            var files = Directory.GetFiles(_schemesFolder, "*.json");
            foreach (var file in files)
            {
                try
                {
                    string json = File.ReadAllText(file);
                    var existing = JsonSerializer.Deserialize<RenameScheme>(json, _jsonOptions);
                    if (existing != null && existing.Name == scheme.Name)
                    {
                        File.Delete(file);
                        break;
                    }
                }
                catch
                {
                }
            }
        }
        catch
        {
        }
    }

    public RenameScheme ExportSchemeToText(RenameScheme scheme)
    {
        return scheme;
    }

    public RenameScheme? ImportSchemeFromText(string json)
    {
        try
        {
            return JsonSerializer.Deserialize<RenameScheme>(json, _jsonOptions);
        }
        catch
        {
            return null;
        }
    }
}
