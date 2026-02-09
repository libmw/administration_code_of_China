const fs = require("fs");

// Read the list.json file
const listData = JSON.parse(fs.readFileSync("list.json", "utf8"));

// Function to transform the data
function transformAreaData(data) {
  const result = [];

  for (const [areaCode, areaName] of Object.entries(data)) {
    const { level, parentCode } = getAreaParentAndLevel(areaCode, data);

    result.push({
      code: areaCode,
      level: level,
      name: areaName,
      parentCode: parentCode,
    });
  }

  return result;
}

const getAreaParentAndLevel = (areaCode, data) => {
  // If the areaCode ends with '0000', it's level 1
  if (areaCode.endsWith("0000")) {
    return {
      level: 1,
      parentCode: "",
    };
  }

  // Get first two and first four numbers
  const firstTwoNumber = areaCode.slice(0, 2);
  const firstFourNumber = areaCode.slice(0, 4);

  //重庆的几个特殊区域，它们是区县级别，但是它们不符合后续的所有逻辑，所以直接先把他们特殊处理了
  if (firstFourNumber === "5002") {
    return {
      level: 3,
      parentCode: `500100`,
    };
  }

  // 假定当前区域是一个区县，potentialCityCode为当前区域的上级城市code
  let potentialCityCode = `${firstFourNumber}00`;

  // 当前区域的潜在上级city不存在，那它就不能是区县，直接是地市级，，如新疆的石河子市不属于任何city
  if (!data[potentialCityCode]) {
    return {
      level: 2,
      parentCode: `${firstTwoNumber}0000`,
    };
  }

  // 当前区域的潜在上级city就是它自己，说明当前区域是地市级
  if (potentialCityCode === areaCode) {
    return {
      level: 2,
      parentCode: `${firstTwoNumber}0000`,
    };
  }

  return {
    level: 3,
    parentCode: `${firstFourNumber}00`,
  };

  // // If we can find potentialCityCode but potentialCityCode equals self's number, then level is 2,current area is a area level city(地级市)，但是重庆的某些区域除外
  // if (data[potentialCityCode]) {
  //    else
  // } else {
  //   level = 2;
  //   parentCode = ;
  // }
};

// Transform the data
const transformedData = transformAreaData(listData);

// Output the result (you can also write to a file if needed)
console.log(JSON.stringify(transformedData, null, 2));

// Optionally, write to a new file
fs.writeFileSync(
  "transformed_areas.json",
  JSON.stringify(transformedData, null, 2),
);

console.log(`Transformed ${transformedData.length} area records.`);
