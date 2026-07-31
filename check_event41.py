import subprocess
import xml.etree.ElementTree as ET

ps_script = """
Get-WinEvent -FilterHashtable @{LogName='System'; Id=41} -MaxEvents 5 | ForEach-Object { $_.ToXml() }
"""

res = subprocess.run(["powershell", "-Command", ps_script], capture_output=True, text=True)

events = res.stdout.split("</Event>")
for ev in events:
    if "<Event" in ev:
        full_xml = ev[ev.find("<Event"):] + "</Event>"
        try:
            root = ET.fromstring(full_xml)
            time_node = root.find(".//{*}TimeCreated")
            time_val = time_node.attrib.get("SystemTime") if time_node is not None else "Unknown"
            
            data_dict = {}
            for data in root.findall(".//{*}Data"):
                name = data.attrib.get("Name")
                data_dict[name] = data.text
            
            print(f"Timestamp: {time_val}")
            print(f"  BugcheckCode: {data_dict.get('BugcheckCode')}")
            print(f"  PowerButtonTimestamp: {data_dict.get('PowerButtonTimestamp')}")
            print(f"  SleepInProgress: {data_dict.get('SleepInProgress')}")
            print(f"  ConnectedStandbyInProgress: {data_dict.get('ConnectedStandbyInProgress')}")
        except Exception as e:
            print("Error parsing event:", e)
