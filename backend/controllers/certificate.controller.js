import { Certificate } from "../models/certificate.model.js";
import { sendResponse } from "../utils/sendResponse.js";

export async function createCertificate(req, res) {
  const { title, issuer, verifyLink } = req.body;

  if (!title || !issuer) {
    return sendResponse(res, 400, "Title and issuer are required");
  }

  const certificate = await Certificate.create({
    user: req.user._id,
    title,
    issuer,
    verifyLink,
  });

  return sendResponse(res, 201, "Certificate created successfully", {
    certificate,
  });
}

export async function getMyCertificates(req, res) {
  const certificates = await Certificate.find({ user: req.user._id }).sort({
    createdAt: -1,
  });

  return sendResponse(res, 200, "Certificates fetched successfully", {
    certificates,
  });
}

export async function getCertificateById(req, res) {
  const certificate = await Certificate.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!certificate) {
    return sendResponse(res, 404, "Certificate not found");
  }

  return sendResponse(res, 200, "Certificate fetched successfully", {
    certificate,
  });
}

export async function deleteCertificate(req, res) {
  const certificate = await Certificate.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!certificate) {
    return sendResponse(res, 404, "Certificate not found");
  }

  return sendResponse(res, 200, "Certificate deleted successfully");
}
