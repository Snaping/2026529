using System.Text.Json;
using System.Text.Json.Serialization;

namespace BatchRename.Models;

[JsonDerivedType(typeof(SequenceRule), typeDiscriminator: "Sequence")]
[JsonDerivedType(typeof(ReplaceRule), typeDiscriminator: "Replace")]
[JsonDerivedType(typeof(DeleteRule), typeDiscriminator: "Delete")]
[JsonDerivedType(typeof(RegexRule), typeDiscriminator: "Regex")]
[JsonDerivedType(typeof(CaseConvertRule), typeDiscriminator: "CaseConvert")]
[JsonDerivedType(typeof(DateTimeRule), typeDiscriminator: "DateTime")]
[JsonDerivedType(typeof(MetadataRule), typeDiscriminator: "Metadata")]
public abstract class RenameRuleBase
{
    public abstract RuleType RuleType { get; }
    public string Name { get; set; } = string.Empty;
    public bool Enabled { get; set; } = true;
    public int Order { get; set; }
    public bool ApplyToExtension { get; set; } = false;

    public abstract string Apply(string input, FileItem fileItem, int fileIndex);

    public abstract string GetDescription();

    public virtual RenameRuleBase Clone()
    {
        var json = JsonSerializer.Serialize(this, GetType());
        return (RenameRuleBase)JsonSerializer.Deserialize(json, GetType())!;
    }
}
