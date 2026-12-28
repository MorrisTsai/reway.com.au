"""Run with a local BP0068 xlsx path. No workbook macros or network access."""
import sys, hashlib, json
from pathlib import Path
from zipfile import ZipFile
from xml.etree import ElementTree as ET
from collections import Counter

expected = json.loads(Path(__file__).with_name('bp0068-2025.json').read_text())
path = Path(sys.argv[1])
digest = hashlib.sha256(path.read_bytes()).hexdigest()
print('SHA256', digest, 'matches archived copy', digest == expected['sha256'])
totals = Counter()
with ZipFile(path) as book:
    fields = ET.fromstring(book.read('xl/pivotCache/pivotCacheDefinition1.xml')).find('{*}cacheFields')
    index = {field.get('name'): i for i, field in enumerate(fields)}
    items = [[item.get('v') for item in field.find('{*}sharedItems')] for field in fields]
    def value(name):
        i = index[name]
        cell = record[i]
        raw = cell.attrib['v']
        return items[i][int(raw)] if cell.tag.endswith('}x') else raw

    with book.open('xl/pivotCache/pivotCacheRecords1.xml') as stream:
        events = ET.iterparse(stream, events=('start','end'))
        root = next(events)[1]
        count = 0
        for event, record in events:
            if event != 'end' or not record.tag.endswith('}r'):
                continue
            count += 1
            if (value('Programme Year') == expected['year']
                and value('Visa Program') == 'Migration Program'
                and value('Applicant Type') == 'Primary'):
                code = value('Occupation').split()[0]
                if code in expected['primaryOutcomes']:
                    visa = value('Visa Subclass').split()[0]
                    totals[code, visa] += int(value('Outcome'))
            root.remove(record)
        assert count == int(root.attrib['count'])
        print(count, 'records checked')
for code, numbers in expected['primaryOutcomes'].items():
    result = [totals[code, str(v)] for v in expected['subclasses']]
    print(code, result)
    assert result == numbers
