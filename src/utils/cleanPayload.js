export function cleanPayload(payload) {
  return Object.entries(payload).reduce((cleanObject, [key, value]) => {
    if (value !== '' && value !== null && value !== undefined) {
      cleanObject[key] = value;
    }

    return cleanObject;
  }, {});
}